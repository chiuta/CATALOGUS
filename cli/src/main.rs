//! catalogus-cli: list | search <text> | show <id> | stats | kit <id>...
use serde_json::Value;
use std::{env, fs, process};

fn fold(s: &str) -> String {
    s.to_lowercase()
        .chars()
        .map(|c| match c {
            'ă' | 'â' | 'á' | 'à' | 'ä' => 'a',
            'î' | 'í' => 'i',
            'ș' | 'ş' | 'ß' => 's',
            'ț' | 'ţ' => 't',
            'é' | 'è' | 'ê' => 'e',
            'ö' | 'ó' => 'o',
            'ü' | 'ú' => 'u',
            c => c,
        })
        .collect()
}

pub fn matches(e: &Value, q: &str) -> bool {
    let q = fold(q);
    let mut hay = String::new();
    for k in ["id", "name", "category", "license"] {
        hay += &format!("{} ", e[k].as_str().unwrap_or(""));
    }
    for k in ["replaces", "tags"] {
        for v in e[k].as_array().into_iter().flatten() {
            hay += &format!("{} ", v.as_str().unwrap_or(""));
        }
    }
    for l in ["ro", "en"] {
        hay += e["summary"][l].as_str().unwrap_or("");
    }
    let hay = fold(&hay);
    q.split_whitespace().all(|w| hay.contains(w))
}

pub fn score(e: &Value) -> f32 {
    ["openSource", "offline", "noAccount", "noTelemetry", "noAds"]
        .iter()
        .map(|k| match e["criteria"][*k].as_str() {
            Some("yes") => 1.0,
            Some("partial") => 0.5,
            _ => 0.0,
        })
        .sum()
}

fn line(e: &Value) -> String {
    format!("{:<24} {:<18} {}/5  {}", e["id"].as_str().unwrap_or(""), e["category"].as_str().unwrap_or(""), score(e), e["name"].as_str().unwrap_or(""))
}

fn main() {
    let a: Vec<String> = env::args().skip(1).collect();
    let path = env::var("CATALOGUS_CATALOG").unwrap_or("../data/catalog.json".into());
    let data = fs::read_to_string(&path).unwrap_or_else(|e| { eprintln!("{path}: {e}"); process::exit(2) });
    let cat: Value = serde_json::from_str(&data).unwrap_or_else(|e| { eprintln!("JSON invalid: {e}"); process::exit(2) });
    let entries = cat["entries"].as_array().cloned().unwrap_or_default();
    match a.first().map(String::as_str) {
        Some("list") => entries.iter().for_each(|e| println!("{}", line(e))),
        Some("search") if a.len() > 1 => {
            let q = a[1..].join(" ");
            let r: Vec<_> = entries.iter().filter(|e| matches(e, &q)).collect();
            r.iter().for_each(|e| println!("{}", line(e)));
            if r.is_empty() { eprintln!("niciun rezultat"); process::exit(1) }
        }
        Some("show") if a.len() > 1 => match entries.iter().find(|e| e["id"] == a[1].as_str()) {
            Some(e) => println!("{}", serde_json::to_string_pretty(e).unwrap()),
            None => { eprintln!("necunoscut: {}", a[1]); process::exit(1) }
        },
        Some("stats") => {
            let mut m = std::collections::BTreeMap::new();
            for e in &entries { *m.entry(e["category"].as_str().unwrap_or("?").to_string()).or_insert(0) += 1; }
            println!("total {}", entries.len());
            for (k, v) in m { println!("{k:<12} {v}"); }
        }
        Some("kit") if a.len() > 1 => {
            for id in &a[1..] {
                match entries.iter().find(|e| e["id"] == id.as_str()) {
                    Some(e) => println!("- [{}]({}) — {}", e["name"].as_str().unwrap_or(""), e["homepage"].as_str().unwrap_or(""), e["summary"]["ro"].as_str().unwrap_or("")),
                    None => eprintln!("necunoscut: {id}"),
                }
            }
        }
        _ => { eprintln!("utilizare: catalogus-cli list | search <text> | show <id> | stats | kit <id>..."); process::exit(64) }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn search_ignores_diacritics_and_replaces() {
        let e = json!({"id":"gimp","name":"GIMP","category":"photo","license":"GPL","replaces":["Photoshop"],"tags":[],"summary":{"ro":"Editor de imagini","en":""}});
        assert!(matches(&e, "photoshop"));
        assert!(matches(&e, "imagini editor"));
        assert!(!matches(&e, "audio"));
    }
    #[test]
    fn score_counts_partial() {
        let e = json!({"criteria":{"openSource":"yes","offline":"partial","noAccount":"no"}});
        assert_eq!(score(&e), 1.5);
    }
}
