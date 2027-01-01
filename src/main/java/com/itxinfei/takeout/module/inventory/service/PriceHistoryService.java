package com.itxinfei.takeout.module.inventory.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.itxinfei.takeout.module.inventory.model.PriceHistory;

import java.util.List;

/**
 * <p>
 * 价格历史服务接口
 * </p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-09-01
 */
public interface PriceHistoryService extends IService<PriceHistory> {

    /**
     * 记录价格变动
     */
    PriceHistory recordPriceChange(Long materialId, java.math.BigDecimal oldPrice, java.math.BigDecimal newPrice,
            String changeReason, Long operatorId);

    /**
     * 查询物料价格历史
     */
    List<PriceHistory> listByMaterialId(Long materialId);
}
