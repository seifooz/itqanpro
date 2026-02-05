/**
 * Script to download missing surahs 78-86 for Juz Amma
 * Run with: node download_missing_surahs.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Missing surahs (78-86)
const surahList = [
    { num: 78, name: "An-Naba" },
    { num: 79, name: "An-Nazi'at" },
    { num: 80, name: "'Abasa" },
    { num: 81, name: "At-Takwir" },
    { num: 82, name: "Al-Infitar" },
    { num: 83, name: "Al-Mutaffifin" },
    { num: 84, name: "Al-Inshiqaq" },
    { num: 85, name: "Al-Buruj" },
    { num: 86, name: "At-Tariq" }
];

function fetchUrl(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', reject);
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function downloadMissingSurahs() {
    console.log('🚀 Downloading missing surahs 78-86...\n');

    const allSurahs = [];

    for (const su of surahList) {
        try {
            console.log(`📖 Downloading: ${su.num}. ${su.name}...`);

            const url = `https://api.alquran.cloud/v1/surah/${su.num}/editions/quran-uthmani,fr.hamidullah,en.transliteration`;
            const json = await fetchUrl(url);

            if (json.code !== 200 || !json.data) {
                console.log(`   ❌ API error for surah ${su.num}`);
                continue;
            }

            // Process ayahs - keep Basmala in first verse (it will be stripped by the app)
            const ayahs = json.data[0].ayahs.map((a, i) => {
                return {
                    num: a.numberInSurah,
                    text: a.text,
                    trans: json.data[1].ayahs[i].text,
                    phon: json.data[2].ayahs[i].text
                };
            });

            allSurahs.push({
                num: su.num,
                name: su.name,
                ayahs: ayahs
            });

            console.log(`   ✅ ${ayahs.length} verses downloaded`);

            // Wait to not overload the API
            await sleep(500);

        } catch (e) {
            console.error(`   ❌ Error for surah ${su.num}:`, e.message);
        }
    }

    // Sort by surah number
    allSurahs.sort((a, b) => a.num - b.num);

    // Create data folder if needed
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir);
    }

    // Save JSON file
    const outputPath = path.join(dataDir, 'missing_surahs_78_86.json');
    fs.writeFileSync(outputPath, JSON.stringify(allSurahs, null, 2), 'utf8');

    console.log(`\n✨ Done! ${allSurahs.length} surahs saved to:`);
    console.log(`   📁 ${outputPath}`);

    // Print stats
    let totalAyahs = 0;
    allSurahs.forEach(s => totalAyahs += s.ayahs.length);
    console.log(`\n📊 Stats:`);
    console.log(`   - Surahs: ${allSurahs.length}`);
    console.log(`   - Verses: ${totalAyahs}`);
}

downloadMissingSurahs().catch(console.error);
