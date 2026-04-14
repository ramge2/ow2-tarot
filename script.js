const API_KEY = "AIzaSyCIkC4R6zm_ySxv4J9hJh8OEpQRPVu-jXI"; // 주의: 보안상 서버에 두는 것이 좋습니다.

const cardsData = [
    { name: "디바", tarot: "The Star (별)", desc: "희망과 영감, 미래의 가능성" },
    { name: "캐서디", tarot: "Justice (정의)", desc: "공정함, 인과응보, 결단" },
    { name: "리퍼", tarot: "Death (죽음)", desc: "종결과 새로운 시작, 변화" },
    { name: "에코", tarot: "The Magician (마법사)", desc: "창조성, 기술, 잠재력 발휘" },
    { name: "루시우", tarot: "The Chariot (전차)", desc: "승리, 전진, 조화로운 움직임" },
    { name: "트레이서", tarot: "Wheel of Fortune (운명의 수레바퀴)", desc: "운명적인 변화, 행운, 순환" },
    { name: "메르시", tarot: "Temperance (절제)", desc: "균형, 치유, 인내" }
];

const cardContainer = document.getElementById('card-container');
const spreadBtn = document.getElementById('spread-btn');
const resultSection = document.getElementById('result-section');
const aiResponse = document.getElementById('ai-response');
const aiLoading = document.getElementById('ai-loading');

// 카드 생성
cardsData.forEach((data, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <div class="card-inner">
            <div class="card-back">OW</div>
            <div class="card-front">
                <div style="font-size: 12px; font-weight: bold;">${data.tarot}</div>
                <div style="font-size: 14px;">${data.name}</div>
            </div>
        </div>
    `;
    card.dataset.index = index;
    card.addEventListener('click', () => selectCard(card, data));
    cardContainer.appendChild(card);
});

// 카드 펼치기 애니메이션
spreadBtn.addEventListener('click', () => {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, i) => {
        const angle = (i - 3) * 15; // 부채꼴 각도
        const xPos = (i - 3) * 60;  // 가로 위치
        card.style.transform = `translateX(${xPos}px) rotate(${angle}deg)`;
    });
    spreadBtn.disabled = true;
});

// 카드 선택 시
async function selectCard(cardElement, data) {
    if (cardElement.classList.contains('flipped')) return;
    
    const worry = document.getElementById('user-worry').value;
    if (!worry) {
        alert("고민을 먼저 적어주세요!");
        return;
    }

    // 모든 카드 비활성화 및 선택한 카드 뒤집기
    cardElement.classList.add('flipped');
    document.getElementById('card-name').innerText = `${data.name} - ${data.tarot}`;
    resultSection.classList.remove('hidden');
    
    await getAIResponse(worry, data);
}

// Gemini API 호출
async function getAIResponse(worry, card) {
    aiLoading.classList.remove('hidden');
    aiResponse.innerText = "";

    const prompt = `당신은 오버워치 캐릭터 타로 술사입니다. 
    사용자의 고민: "${worry}"
    사용자가 뽑은 카드: "${card.name} (${card.tarot}) - 의미: ${card.desc}"
    
    위 캐릭터의 성격과 타로 카드의 의미를 섞어서 사용자의 고민에 대한 조언을 3줄 내외로 친절하게 답해주세요. 
    말투는 해당 캐릭터의 특징을 살려주세요 (예: 디바라면 "이건 내 방식이야!", 메르시라면 "치유가 필요하겠군요")`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const resData = await response.json();
        const text = resData.candidates[0].content.parts[0].text;
        
        aiLoading.classList.add('hidden');
        aiResponse.innerText = text;
    } catch (error) {
        aiLoading.classList.add('hidden');
        aiResponse.innerText = "운명을 읽는 데 실패했습니다. 다시 시도해주세요.";
        console.error(error);
    }
}