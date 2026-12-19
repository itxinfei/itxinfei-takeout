package com.itxinfei.takeout.common.event;

/**
 * 订单完成事件
 * 在订单状态变为已完成时发布
 *
 * @author itxinfei
 * @since 2026-07-17
 */
public class OrderCompletedEvent extends OrderDomainEvent {

    public OrderCompletedEvent(Object source, Long orderId, Long tenantId) {
        super(source, orderId, tenantId);
    }
}
