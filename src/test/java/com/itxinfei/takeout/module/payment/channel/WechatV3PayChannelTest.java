package com.itxinfei.takeout.module.payment.channel;

import com.github.binarywang.wxpay.bean.request.WxPayOrderQueryV3Request;
import com.github.binarywang.wxpay.bean.request.WxPayRefundV3Request;
import com.github.binarywang.wxpay.bean.result.WxPayOrderQueryV3Result;
import com.github.binarywang.wxpay.bean.result.WxPayRefundV3Result;
import com.github.binarywang.wxpay.bean.result.WxPayUnifiedOrderV3Result;
import com.github.binarywang.wxpay.bean.result.enums.TradeTypeEnum;
import com.github.binarywang.wxpay.service.WxPayService;
import com.itxinfei.takeout.module.payment.channel.real.WechatV3PayChannel;
import com.itxinfei.takeout.module.payment.channel.sdk.WechatSdkClients;
import com.itxinfei.takeout.module.payment.model.PaymentChannelConfig;
import com.itxinfei.takeout.utils.QRCodeUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * {@link WechatV3PayChannel} 单元测试：用 Mockito 模拟 {@link WxPayService}，
 * 验证 NATIVE 下单二维码、查询状态映射、退款反查原单总额与状态映射（不启动 Spring、不发真实网络）。
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-09-21
 */
class WechatV3PayChannelTest {

    private WxPayService wxPayService;
    private WechatSdkClients clients;
    private WechatV3PayChannel channel;

    @BeforeEach
    void setUp() {
        wxPayService = mock(WxPayService.class);
        clients = mock(WechatSdkClients.class);
        when(clients.getWxPayService()).thenReturn(wxPayService);

        QRCodeUtil qrCodeUtil = mock(QRCodeUtil.class);
        when(qrCodeUtil.generateDataUri(anyString())).thenReturn("data:image/png;base64,AAA");

        PaymentChannelConfig config = new PaymentChannelConfig();
        config.setWxAppId("wx123456");
        config.setWxMchId("1900000000");
        config.setPayNotifyUrl("https://example.com/api/payment/notify/WECHAT");
        config.setRefundNotifyUrl("https://example.com/api/payment/refund-notify/WECHAT");

        channel = new WechatV3PayChannel(clients, config, qrCodeUtil);
    }

    @Test
    void nativeOrderReturnsCodeUrlAndQrDataUri() throws Exception {
        WxPayUnifiedOrderV3Result prepayResponse = new WxPayUnifiedOrderV3Result();
        prepayResponse.setCodeUrl("weixin://wxpay/bizpayurl?pr=abc123");
        when(wxPayService.createOrderV3(org.mockito.ArgumentMatchers.eq(TradeTypeEnum.NATIVE), any())).thenReturn(prepayResponse);

        PayRequest request = new PayRequest();
        request.setTradeNo("T1001");
        request.setSubject("心飞外卖-订单T1001");
        request.setAmount(new BigDecimal("0.01"));

        PayResponse response = channel.createOrder(request);
        assertTrue(response.isSuccess());
        assertEquals("NATIVE", response.getPayType());
        assertEquals("weixin://wxpay/bizpayurl?pr=abc123", response.getPayUrl());
        assertEquals("data:image/png;base64,AAA", response.getQrCodeUrl());
    }

    @Test
    void querySuccessMapsTransaction() throws Exception {
        WxPayOrderQueryV3Result transaction = new WxPayOrderQueryV3Result();
        transaction.setTradeState("SUCCESS");
        transaction.setTransactionId("4200-wx-transaction-id");
        when(wxPayService.queryOrderV3(any(WxPayOrderQueryV3Request.class))).thenReturn(transaction);

        PayResponse response = channel.queryOrder("T1001");
        assertTrue(response.isSuccess());
        assertEquals("4200-wx-transaction-id", response.getChannelTradeNo());
    }

    @Test
    void queryNotPayIsNotSuccess() throws Exception {
        WxPayOrderQueryV3Result transaction = new WxPayOrderQueryV3Result();
        transaction.setTradeState("NOTPAY");
        when(wxPayService.queryOrderV3(any(WxPayOrderQueryV3Request.class))).thenReturn(transaction);

        PayResponse response = channel.queryOrder("T1001");
        assertFalse(response.isSuccess());
    }

    @Test
    void refundSuccessUsesQueriedOriginalTotal() throws Exception {
        // 反查原单总额：1.00 元 = 100 分
        WxPayOrderQueryV3Result paidTransaction = new WxPayOrderQueryV3Result();
        paidTransaction.setTradeState("SUCCESS");
        com.github.binarywang.wxpay.bean.result.WxPayOrderQueryV3Result.Amount amount = new com.github.binarywang.wxpay.bean.result.WxPayOrderQueryV3Result.Amount();
        amount.setTotal(100);
        paidTransaction.setAmount(amount);
        when(wxPayService.queryOrderV3(any(WxPayOrderQueryV3Request.class))).thenReturn(paidTransaction);

        WxPayRefundV3Result refund = new WxPayRefundV3Result();
        refund.setRefundId("5000-wx-refund-id");
        refund.setStatus("SUCCESS");
        when(wxPayService.refundV3(any(WxPayRefundV3Request.class))).thenReturn(refund);

        RefundRequest request = new RefundRequest();
        request.setChannelTradeNo("4200-wx-transaction-id");
        request.setAmount(new BigDecimal("0.01"));
        request.setOutRequestNo("RF20260921001");

        RefundResponse response = channel.refund(request);
        assertTrue(response.isSuccess());
        assertEquals("5000-wx-refund-id", response.getRefundChannelTradeNo());
    }

    @Test
    void refundWithoutTransactionIdIsRejected() throws Exception {
        RefundRequest request = new RefundRequest();
        request.setAmount(new BigDecimal("0.01"));
        request.setOutRequestNo("RF20260921002");

        RefundResponse response = channel.refund(request);
        assertFalse(response.isSuccess());
    }
}
