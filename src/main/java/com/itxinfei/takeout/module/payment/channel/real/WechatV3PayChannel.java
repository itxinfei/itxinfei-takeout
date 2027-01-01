package com.itxinfei.takeout.module.payment.channel.real;

import com.github.binarywang.wxpay.bean.notify.SignatureHeader;
import com.github.binarywang.wxpay.bean.notify.WxPayNotifyV3Result;
import com.github.binarywang.wxpay.v3.util.SignUtils;
import com.github.binarywang.wxpay.bean.notify.WxPayRefundNotifyV3Result;
import com.github.binarywang.wxpay.bean.request.WxPayRefundV3Request;
import com.github.binarywang.wxpay.bean.request.WxPayUnifiedOrderV3Request;
import com.github.binarywang.wxpay.bean.request.WxPayOrderQueryV3Request;
import com.github.binarywang.wxpay.bean.result.WxPayOrderQueryV3Result;
import com.github.binarywang.wxpay.bean.result.WxPayRefundQueryV3Result;
import com.github.binarywang.wxpay.bean.result.WxPayRefundV3Result;
import com.github.binarywang.wxpay.bean.result.WxPayUnifiedOrderV3Result;
import com.github.binarywang.wxpay.bean.result.enums.TradeTypeEnum;
import com.github.binarywang.wxpay.service.WxPayService;
import com.itxinfei.takeout.module.payment.channel.PayRequest;
import com.itxinfei.takeout.module.payment.channel.PayResponse;
import com.itxinfei.takeout.module.payment.channel.PaymentChannel;
import com.itxinfei.takeout.module.payment.channel.RefundQueryCapable;
import com.itxinfei.takeout.module.payment.channel.RefundRequest;
import com.itxinfei.takeout.module.payment.channel.RefundResponse;
import com.itxinfei.takeout.module.payment.channel.notify.NotifyRequest;
import com.itxinfei.takeout.module.payment.channel.notify.NotifyResult;
import com.itxinfei.takeout.module.payment.channel.notify.NotifyUrlRouter;
import com.itxinfei.takeout.module.payment.channel.notify.RealNotifyCapable;
import com.itxinfei.takeout.module.payment.channel.notify.RefundNotifyResult;
import com.itxinfei.takeout.module.payment.channel.sdk.WechatSdkClients;
import com.itxinfei.takeout.module.payment.model.PaymentChannelConfig;
import com.itxinfei.takeout.utils.QRCodeUtil;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * 微信支付 APIv3 真实渠道（WxJava 4.8.0）。
 * <p>
 * 通过 {@code WechatSdkBuilder} 构建的 {@link WxPayService} 实现：
 * NATIVE 扫码下单（返回 code_url 并渲染为二维码）、H5 跳转下单、JSAPI 小程序内支付、
 * 按商户单号查询、申请退款、按退款单号查退款终态、支付/退款回调验签解析。
 * 实例由 {@code PaymentChannelFactory} 在非 mock 模式下按「租户 + 渠道」创建并缓存，
 * 故本身不是 Spring Bean，构造时注入复用的 SDK 服务、配置与二维码工具。
 * </p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-09-21
 */
@Slf4j
public class WechatV3PayChannel implements PaymentChannel, RealNotifyCapable, RefundQueryCapable {

    private static final String CURRENCY_CNY = "CNY";
    private static final String H5_TYPE_WAP = "Wap";
    private static final String STATE_SUCCESS = "SUCCESS";

    private final WechatSdkClients clients;
    private final PaymentChannelConfig config;
    private final QRCodeUtil qrCodeUtil;

    public WechatV3PayChannel(WechatSdkClients clients, PaymentChannelConfig config,
                              QRCodeUtil qrCodeUtil) {
        this.clients = clients;
        this.config = config;
        this.qrCodeUtil = qrCodeUtil;
    }

    private WxPayService wxPayService() {
        return clients.getWxPayService();
    }

    @Override
    public PayResponse createOrder(PayRequest request) {
        String payType = resolvePayType(request.getPayType());
        log.info("[微信支付] 创建订单 tradeNo={}, amount={}, payType={}",
                request.getTradeNo(), request.getAmount(), payType);
        try {
            if ("H5".equals(payType)) {
                return createH5Order(request);
            }
            // JSAPI 小程序内支付（miniapp 前置改造 5.3）：payer 必须携带 openid
            if ("JSAPI".equals(payType)) {
                return createJsapiOrder(request);
            }
            return createNativeOrder(request);
        } catch (Exception e) {
            log.error("[微信支付] 下单失败 tradeNo={}, err={}", request.getTradeNo(), errOf(e), e);
            return payFail(errOf(e));
        }
    }

    /**
     * JSAPI 小程序下单：返回 wx.requestPayment 调起五参（appId/timeStamp/nonceStr/package/signType/paySign）。
     * <p>openid 由控制器从当前登录用户档案取（PayRequest.openid），缺失直接失败；
     * 调起签名由 {@code WechatSdkClients#getSigner}（SHA256withRSA）组装。</p>
     */
    private PayResponse createJsapiOrder(PayRequest request) {
        if (request.getOpenid() == null || request.getOpenid().isBlank()) {
            log.warn("[微信支付] JSAPI 下单缺少 openid tradeNo={}", request.getTradeNo());
            return payFail("当前账号未绑定微信，请先使用微信登录绑定后再支付");
        }
        WxPayUnifiedOrderV3Request jsapiRequest = new WxPayUnifiedOrderV3Request();
        jsapiRequest.setDescription(resolveDescription(request));
        jsapiRequest.setOutTradeNo(request.getTradeNo());
        jsapiRequest.setNotifyUrl(NotifyUrlRouter.withTenant(config.getPayNotifyUrl(), config.getTenantId()));
        jsapiRequest.setAmount(amountOf(request.getAmount()));
        WxPayUnifiedOrderV3Request.Payer payer = new WxPayUnifiedOrderV3Request.Payer();
        payer.setOpenid(request.getOpenid());
        jsapiRequest.setPayer(payer);

        WxPayUnifiedOrderV3Result jsapiResponse;
        try {
            jsapiResponse = wxPayService().createOrderV3(TradeTypeEnum.JSAPI, jsapiRequest);
        } catch (com.github.binarywang.wxpay.exception.WxPayException e) {
            throw new RuntimeException("JSAPI 下单失败 tradeNo=" + request.getTradeNo(), e);
        }
        String prepayId = jsapiResponse.getPrepayId();
        String packageVal = "prepay_id=" + prepayId;

        String appId = config.getWxAppId();
        String timeStamp = String.valueOf(System.currentTimeMillis() / 1000);
        String nonceStr = UUID.randomUUID().toString().replace("-", "");
        // 签名串：appId\n timeStamp\n nonceStr\n package\n（微信支付 JSAPI 调起签名规范）
        String message = appId + "\n" + timeStamp + "\n" + nonceStr + "\n" + packageVal + "\n";
        String paySign;
        try {
            paySign = SignUtils.sign(message, wxPayService().getConfig().getPrivateKey());
        } catch (Exception e) {
            throw new RuntimeException("JSAPI 调起签名失败 tradeNo=" + request.getTradeNo(), e);
        }

        // 字段名对齐 wx.requestPayment 入参
        Map<String, String> params = new HashMap<>();
        params.put("appId", appId);
        params.put("timeStamp", timeStamp);
        params.put("nonceStr", nonceStr);
        params.put("package", packageVal);
        params.put("signType", "RSA");
        params.put("paySign", paySign);

        PayResponse response = successResponse("JSAPI");
        response.setJsapiParams(params);
        response.setRawResponse(packageVal);
        return response;
    }

    /**
     * NATIVE 扫码下单：返回 code_url，并渲染为 PNG 二维码 Data URI。
     */
    private PayResponse createNativeOrder(PayRequest request) {
        WxPayUnifiedOrderV3Request prepayRequest = new WxPayUnifiedOrderV3Request();
        prepayRequest.setDescription(resolveDescription(request));
        prepayRequest.setOutTradeNo(request.getTradeNo());
        prepayRequest.setNotifyUrl(NotifyUrlRouter.withTenant(config.getPayNotifyUrl(), config.getTenantId()));
        prepayRequest.setAmount(amountOf(request.getAmount()));

        WxPayUnifiedOrderV3Result nativeResponse;
        try {
            nativeResponse = wxPayService().createOrderV3(TradeTypeEnum.NATIVE, prepayRequest);
        } catch (com.github.binarywang.wxpay.exception.WxPayException e) {
            throw new RuntimeException("NATIVE 下单失败 tradeNo=" + request.getTradeNo(), e);
        }
        String codeUrl = nativeResponse.getCodeUrl();

        PayResponse response = successResponse("NATIVE");
        response.setPayUrl(codeUrl);
        response.setQrCodeUrl(qrCodeUtil.generateDataUri(codeUrl));
        response.setRawResponse(codeUrl);
        return response;
    }

    /**
     * H5 跳转下单：返回 h5_url，前端直接 location.href 拉起微信客户端。
     */
    private PayResponse createH5Order(PayRequest request) {
        WxPayUnifiedOrderV3Request h5Request = new WxPayUnifiedOrderV3Request();
        h5Request.setDescription(resolveDescription(request));
        h5Request.setOutTradeNo(request.getTradeNo());
        h5Request.setNotifyUrl(NotifyUrlRouter.withTenant(config.getPayNotifyUrl(), config.getTenantId()));
        h5Request.setAmount(amountOf(request.getAmount()));

        // H5 支付必须提供场景信息：用户终端 IP 与 H5 场景类型，否则微信拒绝下单
        WxPayUnifiedOrderV3Request.SceneInfo sceneInfo = new WxPayUnifiedOrderV3Request.SceneInfo();
        sceneInfo.setPayerClientIp(resolveClientIp(request));
        WxPayUnifiedOrderV3Request.H5Info h5Info = new WxPayUnifiedOrderV3Request.H5Info();
        h5Info.setType(H5_TYPE_WAP);
        sceneInfo.setH5Info(h5Info);
        h5Request.setSceneInfo(sceneInfo);

        WxPayUnifiedOrderV3Result h5Response;
        try {
            h5Response = wxPayService().createOrderV3(TradeTypeEnum.H5, h5Request);
        } catch (com.github.binarywang.wxpay.exception.WxPayException e) {
            throw new RuntimeException("H5 下单失败 tradeNo=" + request.getTradeNo(), e);
        }
        String h5Url = h5Response.getH5Url();

        PayResponse response = successResponse("H5");
        response.setPayUrl(h5Url);
        response.setRawResponse(h5Url);
        return response;
    }

    @Override
    public PayResponse queryOrder(String tradeNo) {
        log.info("[微信支付] 查询订单 tradeNo={}", tradeNo);
        try {
            WxPayOrderQueryV3Request queryRequest = new WxPayOrderQueryV3Request();
            queryRequest.setOutTradeNo(tradeNo);
            WxPayOrderQueryV3Result transaction = wxPayService().queryOrderV3(queryRequest);

            PayResponse response = new PayResponse();
            String state = transaction.getTradeState();
            response.setRawResponse(state);
            if (STATE_SUCCESS.equals(state)) {
                response.setSuccess(true);
                response.setChannelTradeNo(transaction.getTransactionId());
            } else {
                // 未支付/支付中/已关闭/已撤销/退款等均非成功，不触发支付成功回流
                response.setSuccess(false);
                response.setErrorMsg("微信订单当前状态: " + (state == null ? "UNKNOWN" : state));
            }
            return response;
        } catch (Exception e) {
            log.error("[微信支付] 查询订单失败 tradeNo={}, err={}", tradeNo, errOf(e), e);
            return payFail(errOf(e));
        }
    }

    @Override
    public RefundResponse refund(RefundRequest request) {
        log.info("[微信支付] 申请退款 transactionId={}, refundAmount={}, outRefundNo={}",
                request.getChannelTradeNo(), request.getAmount(), request.getOutRequestNo());
        RefundResponse response = new RefundResponse();
        if (isBlank(request.getChannelTradeNo())) {
            // 微信退款必须带原支付交易号；真实退款只针对已支付订单，缺失说明前置数据异常
            response.setSuccess(false);
            response.setErrorMsg("缺少微信交易号 transaction_id，无法发起退款");
            return response;
        }
        try {
            // 微信退款金额模型的 total 为「原订单总金额」，按 transaction_id 反查得到
            Long totalFen = queryTotalByTransactionId(request.getChannelTradeNo());

            WxPayRefundV3Request createRequest = new WxPayRefundV3Request();
            createRequest.setTransactionId(request.getChannelTradeNo());
            createRequest.setOutRefundNo(request.getOutRequestNo());
            if (!isBlank(request.getReason())) {
                createRequest.setReason(request.getReason());
            }
            if (!isBlank(config.getRefundNotifyUrl())) {
                // 与支付回调同口径追加租户路由参数：refund-notify 消费端强制要求 tenantId，
                // 漏拼会让所有微信退款通知被拒（只能靠对账查单延迟兜底）
                createRequest.setNotifyUrl(
                        NotifyUrlRouter.withTenant(config.getRefundNotifyUrl(), config.getTenantId()));
            }
            WxPayRefundV3Request.Amount reqAmount = new WxPayRefundV3Request.Amount();
            reqAmount.setRefund(toFen(request.getAmount()));
            reqAmount.setTotal(totalFen.intValue());
            reqAmount.setCurrency(CURRENCY_CNY);
            createRequest.setAmount(reqAmount);

            WxPayRefundV3Result refund = wxPayService().refundV3(createRequest);
            String status = refund.getStatus();
            if (STATE_SUCCESS.equals(status)) {
                response.setSuccess(true);
                response.setRefundChannelTradeNo(refund.getRefundId());
            } else if ("PROCESSING".equals(status)) {
                // 退款已受理、待银行/渠道确认：标记 processing，仅登记记录不联动，终态以退款回调为准
                response.setSuccess(false);
                response.setProcessing(true);
                response.setRefundChannelTradeNo(refund.getRefundId());
                response.setErrorMsg("退款处理中（PROCESSING），等待微信确认");
                log.warn("[微信支付] 退款处理中 outRefundNo={}, refundId={}",
                        request.getOutRequestNo(), refund.getRefundId());
            } else {
                response.setSuccess(false);
                response.setErrorMsg("微信退款未成功，状态: " + status);
            }
            return response;
        } catch (Exception e) {
            log.error("[微信支付] 退款失败 transactionId={}, err={}",
                    request.getChannelTradeNo(), errOf(e), e);
            response.setSuccess(false);
            response.setErrorMsg(errOf(e));
            return response;
        }
    }

    /**
     * 按商户退款单号查询微信退款终态（PROCESSING 退款对账兜底）。
     */
    @Override
    public RefundNotifyResult queryRefundStatus(String outRefundNo) {
        log.info("[微信支付] 查询退款单 outRefundNo={}", outRefundNo);
        RefundNotifyResult result = new RefundNotifyResult();
        result.setOutRefundNo(outRefundNo);
        try {
            WxPayRefundQueryV3Result refund = wxPayService().refundQueryV3(outRefundNo);
            result.setSuccess(true);
            result.setStatus(refund.getStatus());
            result.setRefundId(refund.getRefundId());
            return result;
        } catch (Exception e) {
            log.error("[微信支付] 查询退款单失败 outRefundNo={}, err={}", outRefundNo, errOf(e), e);
            result.setSuccess(false);
            result.setErrorMsg(errOf(e));
            return result;
        }
    }

    /**
     * 按微信交易号反查原订单总金额（分）。
     */
    private Long queryTotalByTransactionId(String transactionId) {
        WxPayOrderQueryV3Request queryRequest = new WxPayOrderQueryV3Request();
        queryRequest.setTransactionId(transactionId);
        WxPayOrderQueryV3Result transaction;
        try {
            transaction = wxPayService().queryOrderV3(queryRequest);
        } catch (com.github.binarywang.wxpay.exception.WxPayException e) {
            throw new RuntimeException("反查原订单失败 transactionId=" + transactionId, e);
        }
        if (transaction == null || transaction.getAmount() == null
                || transaction.getAmount().getTotal() == null) {
            throw new IllegalStateException("反查原订单金额为空 transactionId=" + transactionId);
        }
        return transaction.getAmount().getTotal().longValue();
    }

    @Override
    public NotifyResult parsePayment(NotifyRequest request) {
        NotifyResult result = new NotifyResult();
        try {
            WxPayNotifyV3Result notify = wxPayService().parseOrderNotifyV3Result(
                    request.getBody(), buildSignatureHeader(request));
            WxPayNotifyV3Result.DecryptNotifyResult transaction = notify.getResult();

            result.setTradeNo(transaction.getOutTradeNo());
            result.setChannelTradeNo(transaction.getTransactionId());
            if (transaction.getAmount() != null && transaction.getAmount().getTotal() != null) {
                long totalFen = transaction.getAmount().getTotal().longValue();
                result.setAmount(new BigDecimal(totalFen)
                        .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP));
            }
            if (STATE_SUCCESS.equals(transaction.getTradeState())) {
                result.setSuccess(true);
            } else {
                result.setSuccess(false);
                result.setErrorMsg("微信支付通知状态: " + transaction.getTradeState());
            }
        } catch (Exception e) {
            // 验签失败/解密失败/报文异常均不得触发回流
            log.warn("[微信支付] 支付回调解析失败 err={}", errOf(e));
            result.setSuccess(false);
            result.setErrorMsg("微信支付回调验签/解析失败: " + errOf(e));
        }
        return result;
    }

    @Override
    public RefundNotifyResult parseRefund(NotifyRequest request) {
        RefundNotifyResult result = new RefundNotifyResult();
        try {
            WxPayRefundNotifyV3Result notification = wxPayService().parseRefundNotifyV3Result(
                    request.getBody(), buildSignatureHeader(request));
            WxPayRefundNotifyV3Result.DecryptNotifyResult refundResult = notification.getResult();

            result.setSuccess(true);
            result.setOutRefundNo(refundResult.getOutRefundNo());
            result.setRefundId(refundResult.getRefundId());
            result.setStatus(refundResult.getRefundStatus());
        } catch (Exception e) {
            log.warn("[微信支付] 退款回调解析失败 err={}", errOf(e));
            result.setSuccess(false);
            result.setErrorMsg("微信退款回调验签/解析失败: " + errOf(e));
        }
        return result;
    }

    /** 组装微信回调验签所需的头（SignatureHeader）。 */
    private SignatureHeader buildSignatureHeader(NotifyRequest request) {
        return SignatureHeader.builder()
                .serial(request.header("Wechatpay-Serial"))
                .nonce(request.header("Wechatpay-Nonce"))
                .signature(request.header("Wechatpay-Signature"))
                .timeStamp(request.header("Wechatpay-TimeStamp"))
                .build();
    }

    /** 组装下单金额模型（元 → 分）。 */
    private WxPayUnifiedOrderV3Request.Amount amountOf(BigDecimal yuan) {
        WxPayUnifiedOrderV3Request.Amount amount = new WxPayUnifiedOrderV3Request.Amount();
        amount.setTotal(toFen(yuan));
        amount.setCurrency(CURRENCY_CNY);
        return amount;
    }

    /**
     * 解析支付方式：仅 NATIVE / H5 / JSAPI，默认 NATIVE（PC 也走扫码）。
     */
    private String resolvePayType(String payType) {
        if (payType != null && "H5".equalsIgnoreCase(payType.trim())) {
            return "H5";
        }
        // JSAPI 小程序内支付（miniapp 前置改造 5.3）
        if (payType != null && "JSAPI".equalsIgnoreCase(payType.trim())) {
            return "JSAPI";
        }
        return "NATIVE";
    }

    private String resolveDescription(PayRequest request) {
        if (!isBlank(request.getDescription())) {
            return request.getDescription().trim();
        }
        if (!isBlank(request.getSubject())) {
            return request.getSubject().trim();
        }
        return "心飞外卖订单";
    }

    private String resolveClientIp(PayRequest request) {
        if (!isBlank(request.getClientIp())) {
            return request.getClientIp().trim();
        }
        return "127.0.0.1";
    }

    /** 元 → 分（四舍五入到整数分）。 */
    private int toFen(BigDecimal yuan) {
        return yuan.multiply(new BigDecimal("100")).setScale(0, RoundingMode.HALF_UP).intValue();
    }

    private PayResponse successResponse(String payType) {
        PayResponse response = new PayResponse();
        response.setSuccess(true);
        response.setPayType(payType);
        return response;
    }

    private PayResponse payFail(String errorMsg) {
        PayResponse response = new PayResponse();
        response.setSuccess(false);
        response.setErrorMsg(errorMsg);
        return response;
    }

    private boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private String errOf(Exception e) {
        return e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
    }
}
