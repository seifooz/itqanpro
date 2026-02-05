/**
 * Script to merge missing surahs into hifd.html
 * Run with: node merge_surahs.js
 */

const fs = require('fs');
const path = require('path');

// Read the missing surahs data
const missingSurahsPath = path.join(__dirname, 'data', 'missing_surahs_78_86.json');
const missingSurahs = JSON.parse(fs.readFileSync(missingSurahsPath, 'utf8'));

// Read hifd.html
const hifdPath = path.join(__dirname, 'public', 'hifd.html');
let hifdContent = fs.readFileSync(hifdPath, 'utf8');

// Convert the new surahs to inline JSON (minified, same format as existing)
const newSurahsJson = JSON.stringify(missingSurahs);

// The new surahList entries for 78-86
const newSurahListEntries = missingSurahs.map(s => `{ num: ${s.num}, name: "${s.name}" }`).join(', ');

// Find the JUZ_AMMA_DATA declaration and prepend the new surahs  
// The current data starts with [{ "num": 87, ...
const dataStartPattern = /const JUZ_AMMA_DATA = \[\{/;
const dataStartMatch = hifdContent.match(dataStartPattern);

if (dataStartMatch) {
    // Replace the start of the array with our new data + existing data
    // We need to insert our surahs at the beginning
    const newDataStart = 'const JUZ_AMMA_DATA = ' + newSurahsJson.slice(0, -1) + ', {';
    hifdContent = hifdContent.replace(dataStartPattern, newDataStart);
    console.log('✅ Inserted new surahs into JUZ_AMMA_DATA');
}

// Update the surahList to include surahs 78-86
const surahListPattern = /const surahList = \[\{ num: 87,/;
const surahListMatch = hifdContent.match(surahListPattern);

if (surahListMatch) {
    const newSurahListStart = `const surahList = [${newSurahListEntries}, { num: 87,`;
    hifdContent = hifdContent.replace(surahListPattern, newSurahListStart);
    console.log('✅ Updated surahList with new entries');
}

// Also update the stats display from "28" to "37" (total surahs)
hifdContent = hifdContent.replace(/0 \/ 28<\/strong>/g, '0 / 37</strong>');
console.log('✅ Updated stats display');

// Write back the file
fs.writeFileSync(hifdPath, hifdContent, 'utf8');
console.log('\n✨ Successfully merged surahs 78-86 into hifd.html');
console.log(`   📁 ${hifdPath}`);
