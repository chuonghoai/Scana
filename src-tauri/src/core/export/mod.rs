pub mod excel_exporter;
pub mod json_exporter;
pub mod markdown_exporter;

/// Computes normalized percentages rounded to 1 decimal place (summing to 100.0%)
/// using the Largest Remainder Method.
pub fn compute_normalized_percentages(values: &[usize]) -> Vec<f64> {
    if values.is_empty() {
        return Vec::new();
    }
    let total: usize = values.iter().sum();
    if total == 0 {
        return vec![0.0; values.len()];
    }

    let target_tenths: usize = 1000; // 100.0% = 1000 tenths
    let mut base: Vec<usize> = Vec::with_capacity(values.len());
    let mut remainders: Vec<(usize, f64)> = Vec::with_capacity(values.len());
    let mut sum_base = 0usize;

    for (idx, &v) in values.iter().enumerate() {
        let exact = (v as f64 * target_tenths as f64) / total as f64;
        let floored = exact.floor() as usize;
        base.push(floored);
        sum_base += floored;
        remainders.push((idx, exact - floored as f64));
    }

    let mut remaining = target_tenths.saturating_sub(sum_base);
    remainders.sort_by(|a, b| {
        b.1.partial_cmp(&a.1)
            .unwrap_or(std::cmp::Ordering::Equal)
            .then_with(|| a.0.cmp(&b.0))
    });

    for (idx, _) in remainders {
        if remaining == 0 {
            break;
        }
        base[idx] += 1;
        remaining -= 1;
    }

    base.into_iter().map(|t| t as f64 / 10.0).collect()
}
