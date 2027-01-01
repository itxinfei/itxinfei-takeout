package com.itxinfei.takeout.module.payment;

import com.github.binarywang.wxpay.bean.request.WxPayUnifiedOrderV3Request;
import com.github.binarywang.wxpay.bean.result.WxPayUnifiedOrderV3Result;
import com.github.binarywang.wxpay.bean.result.enums.TradeTypeEnum;
import com.github.binarywang.wxpay.config.WxPayConfig;
import com.github.binarywang.wxpay.service.WxPayService;
import com.itxinfei.takeout.module.payment.channel.PayRequest;
import com.itxinfei.takeout.module.payment.channel.PayResponse;
import com.itxinfei.takeout.module.payment.channel.real.WechatV3PayChannel;
import com.itxinfei.takeout.module.payment.channel.sdk.WechatSdkClients;
import com.itxinfei.takeout.module.payment.model.PaymentChannelConfig;
import com.itxinfei.takeout.utils.QRCodeUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.security.KeyPair;
import java.security.KeyPairGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * 微信 JSAPI（小程序）下单分支单元测试（miniapp 前置改造 5.3）。
 * <p>Mockito 模拟 {@link WxPayService} 与测试 RSA 私钥，验证：</p>
 * <ol>
 *   <li>openid 齐全：返回 wx.requestPayment 五参（appId/timeStamp/nonceStr/package/signType=RSA/paySign）；</li>
 *   <li>openid 缺失：fail-closed，不下发任何调起参数；</li>
 *   <li>payer.openid 正确透传给 SDK prepay 请求（appid/mchid 由构建配置注入）。</li>
 * </ol>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-10-22
 */
class WechatJsapiChannelTest {

    private static final String OPENID = "oXyz-test-openid";
    private static final String PREPAY_ID = "wx201410272009395522657a690389285100";

    private WechatV3PayChannel channel;
    private WxPayService wxPayService;

    private WxPayUnifiedOrderV3Request capturedPrepay;

    @BeforeEach
    void setUp() throws Exception {
        wxPayService = mock(WxPayService.class);
        WxPayConfig wxConfig = mock(WxPayConfig.class);
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA");
        kpg.initialize(2048);
        KeyPair keyPair = kpg.generateKeyPair();
        when(wxConfig.getPrivateKey()).thenReturn(keyPair.getPrivate());
        when(wxPayService.getConfig()).thenReturn(wxConfig);

        WechatSdkClients clients = mock(WechatSdkClients.class);
        when(clients.getWxPayService()).thenReturn(wxPayService);
        when(wxPayService.createOrderV3(org.mockito.ArgumentMatchers.eq(TradeTypeEnum.JSAPI), any(WxPayUnifiedOrderV3Request.class)))
                .thenAnswer(inv -> {
                    capturedPrepay = inv.getArgument(1);
                    WxPayUnifiedOrderV3Result resp = new WxPayUnifiedOrderV3Result();
                    resp.setPrepayId(PREPAY_ID);
                    return resp;
                });

        PaymentChannelConfig config = new PaymentChannelConfig();
        config.setWxAppId("wx-test-appid");
        config.setWxMchId("1900000109");
        config.setPayNotifyUrl("https://example.com/api/payment/notify/WECHAT");
        config.setTenantId(1L);

        channel = new WechatV3PayChannel(clients, config, mock(QRCodeUtil.class));
    }

    private PayRequest jsapiRequest(String openid) {
        PayRequest request = new PayRequest();
        request.setTradeNo("TRD20261022001");
        request.setAmount(new BigDecimal("18.80"));
        request.setSubject("心飞外卖-订单1");
        request.setPayType("JSAPI");
        request.setOpenid(openid);
        return request;
    }

    @Test
    void jsapiOrderReturnsWxRequestPaymentParams() {
        PayResponse response = channel.createOrder(jsapiRequest(OPENID));

        assertTrue(response.isSuccess(), "JSAPI 下单应成功: err=" + response.getErrorMsg());
        assertEquals("JSAPI", response.getPayType());
        assertNotNull(response.getJsapiParams());
        assertEquals("wx-test-appid", response.getJsapiParams().get("appId"));
        assertEquals("prepay_id=" + PREPAY_ID, response.getJsapiParams().get("package"));
        assertEquals("RSA", response.getJsapiParams().get("signType"));
        // paySign 由真实 RSA 私钥签名（WxJava SignUtils），非空即通过
        assertNotNull(response.getJsapiParams().get("paySign"));
        assertTrue(response.getJsapiParams().get("paySign").length() > 0);
        assertNotNull(response.getJsapiParams().get("timeStamp"));
        assertNotNull(response.getJsapiParams().get("nonceStr"));
        // payer.openid 透传给微信下单请求
        assertEquals(OPENID, capturedPrepay.getPayer().getOpenid());
    }

    @Test
    void jsapiOrderWithoutOpenidFailsClosed() {
        PayResponse response = channel.createOrder(jsapiRequest(null));

        assertTrue(!response.isSuccess(), "缺 openid 必须失败");
        assertTrue(response.getErrorMsg() != null && response.getErrorMsg().contains("未绑定微信"));
    }
}
