// --- 時計機能 ---
function updateClock() {
    const now = new Date();
    document.getElementById('time').textContent = now.toTimeString().split(' ')[0];
    document.getElementById('date').textContent = now.toISOString().split('T')[0] + " [UTC+9]";
}
setInterval(updateClock, 1000);

// --- マップ初期化 ---
// 上段のメイン世界地図（ダークテーマ風）
const mainMap = L.map('main-map', { center: [0, 0], zoom: 2 });
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(mainMap);

// 下段中央のサテライトマップ（衛星写真）
const subMap = L.map('sub-map', { center: [0, 0], zoom: 4, zoomControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false });
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}').addTo(subMap);

// マーカーと軌道サークル
const issIcon = L.divIcon({
    className: 'iss-marker',
    html: '<div style="width:12px; height:12px; background:#ff0050; border:2px solid #fff; border-radius:50%; box-shadow:0 0 10px #ff0050;"></div>',
    iconSize: [12, 12]
});
const marker = L.marker([0, 0], { icon: issIcon }).addTo(mainMap);
const fovCircle = L.circle([0, 0], { radius: 500000, color: '#00f0ff', weight: 1, fillOpacity: 0.15 }).addTo(mainMap);

// --- 画像ON/OFF切り替えロジック ---
const toggleBtn = document.getElementById('img-toggle');
const subMapDiv = document.getElementById('sub-map');
const disabledMsg = document.getElementById('disabled-msg');
let showSatellite = true;

toggleBtn.addEventListener('click', () => {
    showSatellite = !showSatellite;
    if (showSatellite) {
        toggleBtn.textContent = "IMG: ON";
        toggleBtn.classList.remove('off');
        subMapDiv.style.visibility = "visible";
        disabledMsg.style.display = "none";
    } else {
        toggleBtn.textContent = "IMG: OFF";
        toggleBtn.classList.add('off');
        subMapDiv.style.visibility = "hidden";
        disabledMsg.style.display = "block";
    }
});

// --- エリア判定（簡易版） ---
function getZoneName(lat, lon) {
    if (lat > 10 && lat < 75 && lon > 60 && lon < 150) return "ASIA / アジアンセクター";
    if (lat > 35 && lat < 70 && lon > -10 && lon < 60) return "EUROPE / 欧州セクター";
    if (lat > 15 && lat < 75 && lon > -168 && lon < -50) return "NORTH AMERICA / 北米セクター";
    if (lat > -55 && lat < 15 && lon > -85 && lon < -35) return "SOUTH AMERICA / 南米セクター";
    if (lat > -35 && lat < 35 && lon > -20 && lon < 50) return "AFRICA / アフリカセクター";
    if (lat > -45 && lat < -10 && lon > 110 && lon < 155) return "AUSTRALIA / 豪州セクター";
    return "OCEANUS / 海洋セクター";
}

// --- ISSデータリアルタイム取得（5秒ごと） ---
async function fetchISS() {
    try {
        const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
        const data = await response.json();
        const lat = parseFloat(data.latitude);
        const lon = parseFloat(data.longitude);

        // UI文字更新
        document.getElementById('lat-val').textContent = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
        document.getElementById('lon-val').textContent = `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;
        document.getElementById('zone-val').textContent = getZoneName(lat, lon);

        // マップ位置更新
        const pos = [lat, lon];
        marker.setLatLng(pos);
        fovCircle.setLatLng(pos);
        mainMap.panTo(pos);
        subMap.setView(pos, 4); // サテライト画像も追従

    } catch (error) {
        console.error("ISSデータ取得失敗:", error);
    }
}

// 初回実行と定期ループ
fetchISS();
setInterval(fetchISS, 5000);