package com.itxinfei.takeout.module.dining.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.takeout.module.dining.model.QueueRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * <p>
 * 排队记录 Mapper 接口
 * </p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2024-01-01
 */
@Mapper
public interface QueueMapper extends BaseMapper<QueueRecord> {
}
