package com.itxinfei.takeout.module.payment.channel.sdk;

import com.github.binarywang.wxpay.service.WxPayService;
import com.github.binarywang.wxpay.v3.auth.Signer;

/**
 * 微信支付 SDK 客户端集合（WxJava 4.8.0）。
 * <p>一份商户配置构建一次，随真实渠道按「租户 + 渠道」缓存复用，避免重复构建与证书下载。</p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-09-21
 */
public class WechatSdkClients {

    private final WxPayService wxPayService;
    private final String appId;
    private final Signer signer;

    public WechatSdkClients(WxPayService wxPayService, String appId, Signer signer) {
        this.wxPayService = wxPayService;
        this.appId = appId;
        this.signer = signer;
    }

    public WxPayService getWxPayService() {
        return wxPayService;
    }

    public String getAppId() {
        return appId;
    }

    /** JSAPI 调起签名器（SHA256withRSA，微信支付规范）。 */
    public Signer getSigner() {
        return signer;
    }
}
