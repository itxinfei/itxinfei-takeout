package com.itxinfei.takeout.module.withdraw.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.takeout.module.withdraw.model.WithdrawalRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * <p>
 * 提现记录 Mapper 接口
 * </p>
 *
 * @author itxinfei
 * @since 2026-09-01
 */
@Mapper
public interface WithdrawalRecordMapper extends BaseMapper<WithdrawalRecord> {
}
