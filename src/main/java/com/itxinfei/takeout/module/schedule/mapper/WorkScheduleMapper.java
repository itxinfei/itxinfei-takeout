package com.itxinfei.takeout.module.schedule.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.takeout.module.schedule.model.WorkSchedule;
import org.apache.ibatis.annotations.Mapper;

/**
 * <p>
 * 排班记录 Mapper 接口
 * </p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-08-26
 */
@Mapper
public interface WorkScheduleMapper extends BaseMapper<WorkSchedule> {
}