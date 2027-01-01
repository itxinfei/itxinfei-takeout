package com.itxinfei.takeout.module.export.util;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.extern.slf4j.Slf4j;
import com.itxinfei.takeout.common.CustomException;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;

import jakarta.servlet.http.HttpServletResponse;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URLEncoder;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * <p>
 * 数据导出工具类，提供统一的Excel和PDF文件生成能力。
 * </p>
 *
 * @author itxinfei（心飞为你飞）
 * @since 2026-07-09
 */
@Slf4j
public final class ExportUtil {

    private ExportUtil() {
        throw new AssertionError("工具类不允许实例化");
    }

    /** 日期格式化 */
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final DateTimeFormatter FILE_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    // ==================== Excel 导出 ====================

    /**
     * 导出Excel文件到Response
     *
     * @param response  HttpServletResponse
     * @param fileName 文件名（不含扩展名）
     * @param columns  列定义: LinkedHashMap<表头, 数据key>
     * @param dataList 数据列表
     */
    public static void exportExcel(HttpServletResponse response, String fileName,
                                   LinkedHashMap<String, String> columns,
                                   List<Map<String, Object>> dataList) {
        try {
            byte[] bytes = generateExcel(columns, dataList);
            setExcelResponse(response, fileName);
            try (OutputStream os = response.getOutputStream()) {
                os.write(bytes);
                os.flush();
            }
            log.info("Excel导出成功: {}, 数据行数: {}", fileName, dataList.size());
        } catch (IOException e) {
            log.error("Excel导出失败: {}", fileName, e);
            throw new CustomException("Excel导出失败");
        }
    }

    /**
     * 导出Excel文件到字节数组（供Controller缓存或异步处理）
     *
     * @param columns  列定义: LinkedHashMap<表头, 数据key>
     * @param dataList 数据列表
     * @return Excel文件字节数组
     */
    public static byte[] generateExcelBytes(LinkedHashMap<String, String> columns,
                                            List<Map<String, Object>> dataList) {
        return generateExcel(columns, dataList);
    }

    /**
     * 生成Excel字节数组
     * #12 改用 SXSSFWorkbook 流式写入（滑动窗口100行），避免全量数据驻留内存导致 OOM
     */
    private static byte[] generateExcel(LinkedHashMap<String, String> columns,
                                        List<Map<String, Object>> dataList) {
        // SXSSFWorkbook(100): 滑动窗口保留100行在内存，超出部分刷新到磁盘临时文件
        SXSSFWorkbook workbook = new SXSSFWorkbook(100);
        try {
            Sheet sheet = workbook.createSheet("导出数据");

            // 创建样式
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);

            // 写入表头
            Row headerRow = sheet.createRow(0);
            List<String> headerKeys = new ArrayList<>(columns.keySet());
            for (int i = 0; i < headerKeys.size(); i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columns.get(headerKeys.get(i)));
                cell.setCellStyle(headerStyle);
            }

            // 写入数据行
            for (int rowIdx = 0; rowIdx < dataList.size(); rowIdx++) {
                Row row = sheet.createRow(rowIdx + 1);
                Map<String, Object> rowData = dataList.get(rowIdx);
                for (int colIdx = 0; colIdx < headerKeys.size(); colIdx++) {
                    Cell cell = row.createCell(colIdx);
                    Object value = rowData.get(headerKeys.get(colIdx));
                    setCellValue(cell, value);
                    cell.setCellStyle(dataStyle);
                }
            }

            // SXSSF 流式模式下 autoSizeColumn 无法访问已刷新的行，改用按表头长度估算固定列宽
            for (int i = 0; i < headerKeys.size(); i++) {
                String headerName = columns.get(headerKeys.get(i));
                int charLen = headerName != null ? headerName.length() : 10;
                // 每中文字符约2个字符宽度，最小10、最大40个字符宽度（1单位=1/256字符宽）
                int width = Math.min(Math.max(charLen * 2 + 4, 12), 40) * 256;
                sheet.setColumnWidth(i, width);
            }

            // 冻结首行
            sheet.createFreezePane(0, 1);

            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            workbook.write(bos);
            return bos.toByteArray();

        } catch (IOException e) {
            log.error("生成Excel失败", e);
            throw new CustomException("Excel导出失败");
        } finally {
            // 清理磁盘临时文件，防止泄漏
            workbook.dispose();
            try {
                workbook.close();
            } catch (IOException e) {
                log.warn("关闭SXSSFWorkbook失败", e);
            }
        }
    }

    /**
     * 创建表头样式
     */
    private static CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setFillForegroundColor(IndexedColors.ROYAL_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);

        org.apache.poi.ss.usermodel.Font font = workbook.createFont();
        font.setColor(IndexedColors.WHITE.getIndex());
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);

        return style;
    }

    /**
     * 创建数据行样式
     */
    private static CellStyle createDataStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setWrapText(true);

        org.apache.poi.ss.usermodel.Font font = workbook.createFont();
        font.setFontHeightInPoints((short) 10);
        style.setFont(font);

        return style;
    }

    /**
     * 设置单元格值
     */
    private static void setCellValue(Cell cell, Object value) {
        if (value == null) {
            cell.setCellValue("");
        } else if (value instanceof Number) {
            cell.setCellValue(((Number) value).doubleValue());
        } else if (value instanceof Boolean) {
            cell.setCellValue((Boolean) value);
        } else if (value instanceof LocalDateTime) {
            cell.setCellValue(((LocalDateTime) value).format(DATE_FMT));
        } else {
            cell.setCellValue(value.toString());
        }
    }

    // ==================== PDF 导出 ====================

    /**
     * 导出PDF文件到Response
     *
     * @param response  HttpServletResponse
     * @param fileName  文件名（不含扩展名）
     * @param title     文档标题
     * @param columns   列定义
     * @param dataList  数据列表
     * @param summary   汇总信息（可选），如 {"总订单数": "150", "总金额": "¥12,800.00"}
     */
    public static void exportPdf(HttpServletResponse response, String fileName, String title,
                                 LinkedHashMap<String, String> columns,
                                 List<Map<String, Object>> dataList,
                                 Map<String, String> summary) {
        try {
            byte[] bytes = generatePdf(title, columns, dataList, summary);
            setPdfResponse(response, fileName);
            try (OutputStream os = response.getOutputStream()) {
                os.write(bytes);
                os.flush();
            }
            log.info("PDF导出成功: {}, 数据行数: {}", fileName, dataList.size());
        } catch (Exception e) {
            // 宽异常兜底：有意捕获 Exception，避免单个失败影响主流程
            log.error("PDF导出失败: {}", fileName, e);
            throw new CustomException("PDF导出失败");
        }
    }

    /**
     * 生成PDF字节数组
     *
     * @param title     文档标题
     * @param columns   列定义
     * @param dataList  数据列表
     * @param summary   汇总信息（可选）
     * @return PDF文件字节数组
     */
    public static byte[] generatePdfBytes(String title, LinkedHashMap<String, String> columns,
                                          List<Map<String, Object>> dataList,
                                          Map<String, String> summary) {
        return generatePdf(title, columns, dataList, summary);
    }

    /**
     * 生成PDF
     * PDF中文字体多级fallback，解决Linux/Docker环境无STSong-Light字体的问题
     */
    private static byte[] generatePdf(String title, LinkedHashMap<String, String> columns,
                                      List<Map<String, Object>> dataList,
                                      Map<String, String> summary) {
        try {
            Document document = new Document(PageSize.A4.rotate()); // 横向A4，容纳更多列
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            PdfWriter.getInstance(document, bos);

            BaseFont baseFont = loadChineseBaseFont();
            Font titleFont = new Font(baseFont, 18, Font.BOLD);
            Font headerFont = new Font(baseFont, 10, Font.BOLD);
            Font dataFont = new Font(baseFont, 9, Font.NORMAL);
            Font summaryFont = new Font(baseFont, 10, Font.BOLD);

            document.open();

            // 标题
            Paragraph titlePara = new Paragraph(title, titleFont);
            titlePara.setAlignment(Element.ALIGN_CENTER);
            titlePara.setSpacingAfter(8);
            document.add(titlePara);

            // 导出时间
            Paragraph timePara = new Paragraph("导出时间: " + LocalDateTime.now().format(DATE_FMT), dataFont);
            timePara.setAlignment(Element.ALIGN_CENTER);
            timePara.setSpacingAfter(12);
            document.add(timePara);

            // 汇总信息
            if (summary != null && !summary.isEmpty()) {
                for (Map.Entry<String, String> entry : summary.entrySet()) {
                    Paragraph sumPara = new Paragraph(entry.getKey() + ": " + entry.getValue(), summaryFont);
                    sumPara.setSpacingAfter(4);
                    document.add(sumPara);
                }
                document.add(new Paragraph(" "));
            }

            // 创建并填充表格（等价抽取）
            document.add(buildPdfTable(columns, dataList, baseFont, headerFont, dataFont));

            // 页脚
            document.add(new Paragraph(" "));
            Paragraph footer = new Paragraph("— 心飞外卖数据报表 —", dataFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
            return bos.toByteArray();

        } catch (Exception e) {
            // 宽异常兜底：有意捕获 Exception，避免单个失败影响主流程
            log.error("生成PDF失败", e);
            throw new CustomException("PDF导出失败");
        }
    }

    /**
     * 构建 PDF 数据表格（等价抽取，降低方法长度）。
     *
     * @param columns 列 key->显示名
     * @param dataList 数据行
     * @param baseFont 基础字体
     * @param headerFont 表头字体
     * @param dataFont 数据字体
     * @return 已填充的表格
     */
    private static PdfPTable buildPdfTable(LinkedHashMap<String, String> columns,
                                           List<Map<String, Object>> dataList,
                                           BaseFont baseFont, Font headerFont,
                                           Font dataFont) throws DocumentException {
        List<String> headers = new ArrayList<>(columns.keySet());
        List<String> headerNames = new ArrayList<>(columns.values());
        int colCount = headers.size();
        PdfPTable table = new PdfPTable(colCount);
        table.setWidthPercentage(100);
        table.setSpacingBefore(5);

        // 设置列宽（平均分配）
        float[] widths = new float[colCount];
        for (int i = 0; i < colCount; i++) {
            widths[i] = 1f;
        }
        table.setWidths(widths);

        // 表头
        for (String headerName : headerNames) {
            PdfPCell headerCell = new PdfPCell(new Phrase(headerName, headerFont));
            headerCell.setBackgroundColor(new Color(65, 105, 225)); // 皇家蓝
            headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            headerCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            headerCell.setPadding(5);
            headerCell.setPhrase(new Phrase(headerName,
                    new Font(baseFont, 10, Font.BOLD, Color.WHITE)));
            table.addCell(headerCell);
        }

        // 数据行
        for (int rowIdx = 0; rowIdx < dataList.size(); rowIdx++) {
            Map<String, Object> row = dataList.get(rowIdx);
            for (String header : headers) {
                Object value = row.get(header);
                String cellValue = formatCellValue(value);
                PdfPCell dataCell = new PdfPCell(new Phrase(cellValue, dataFont));
                dataCell.setPadding(4);
                dataCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                // 交替行颜色
                if (rowIdx % 2 == 1) {
                    dataCell.setBackgroundColor(new Color(245, 245, 250));
                }
                table.addCell(dataCell);
            }
        }
        return table;
    }

    // ==================== 响应头设置 ====================

    /**
     * 设置Excel响应头
     */
    private static void setExcelResponse(HttpServletResponse response, String fileName) {
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("UTF-8");
        try {
            String encodedName = URLEncoder.encode(fileName + "_" + LocalDateTime.now().format(FILE_DATE_FMT) + ".xlsx",
                    "UTF-8");
            response.setHeader("Content-Disposition", "attachment; filename=" + encodedName);
        } catch (Exception e) {
            // 宽异常兜底：有意捕获 Exception，避免单个失败影响主流程
            response.setHeader("Content-Disposition", "attachment; filename=export.xlsx");
        }
    }

    /**
     * 设置PDF响应头
     */
    private static void setPdfResponse(HttpServletResponse response, String fileName) {
        response.setContentType("application/pdf");
        response.setCharacterEncoding("UTF-8");
        try {
            String encodedName = URLEncoder.encode(fileName + "_" + LocalDateTime.now().format(FILE_DATE_FMT) + ".pdf",
                    "UTF-8");
            response.setHeader("Content-Disposition", "attachment; filename=" + encodedName);
        } catch (Exception e) {
            // 宽异常兜底：有意捕获 Exception，避免单个失败影响主流程
            response.setHeader("Content-Disposition", "attachment; filename=export.pdf");
        }
    }

    /**
     * 格式化单元格值
     */
    private static String formatCellValue(Object value) {
        if (value == null) {
            return "";
        }
        if (value instanceof LocalDateTime) {
            return ((LocalDateTime) value).format(DATE_FMT);
        }
        return value.toString();
    }

    /** 随包内置的中文字体（SIL OFL，思源黑体 Noto Sans SC），classpath 相对路径 */
    private static final String BUNDLED_CJK_FONT = "/fonts/NotoSansSC-Regular.ttf";

    /**
     * 加载 PDF 中文字体。
     * 优先使用随包内置的思源黑体（字节嵌入），保证 Windows/Linux/Docker 表现一致；
     * 内置字体缺失或损坏时回退到 JDK/Adobe CJK 字体探测，最后回退 Helvetica（不崩，但中文不显示）。
     */
    private static BaseFont loadChineseBaseFont() {
        // 1) 内置思源黑体：name 必须带扩展名，BaseFont 靠 name 后缀判定字体类型
        try (InputStream is = ExportUtil.class.getResourceAsStream(BUNDLED_CJK_FONT)) {
            if (is != null) {
                byte[] fontBytes = is.readAllBytes();
                BaseFont font = BaseFont.createFont("NotoSansSC-Regular.ttf",
                        BaseFont.IDENTITY_H, BaseFont.EMBEDDED, true, fontBytes, null);
                log.info("PDF中文字体加载成功: 内置 {}", BUNDLED_CJK_FONT);
                return font;
            }
            log.warn("未在 classpath 找到内置中文字体 {}，回退系统字体探测", BUNDLED_CJK_FONT);
        } catch (Exception e) {
            log.warn("内置中文字体加载失败，回退系统字体探测", e);
        }

        // 2) 系统/Adobe CJK 字体探测（原逻辑保留为兜底）
        String[][] fontCandidates = {
                {"STSong-Light", "UniGB-UCS2-H"},
                {"SimSun", "UniGB-UCS2-H"},
                {"SimHei", "UniGB-UCS2-H"},
                {"STSong", "UniGB-UCS2-H"},
                {"SimSun", "GBK"},
        };
        for (String[] candidate : fontCandidates) {
            try {
                BaseFont font = BaseFont.createFont(candidate[0], candidate[1], BaseFont.NOT_EMBEDDED);
                log.info("PDF中文字体加载成功: {}-{}", candidate[0], candidate[1]);
                return font;
            } catch (Exception ignored) {
                // 尝试下一个候选字体
            }
        }

        // 3) 最终 fallback：Helvetica（不支持中文，但至少不会崩溃）
        try {
            log.warn("未找到任何中文字体，PDF中文内容可能无法正常显示");
            return BaseFont.createFont("Helvetica", BaseFont.WINANSI, BaseFont.NOT_EMBEDDED);
        } catch (Exception e) {
            // 宽异常兜底：有意捕获 Exception，避免单个失败影响主流程
            log.error("无法加载任何PDF字体", e);
            throw new CustomException("PDF导出失败：字体加载异常");
        }
    }
}
