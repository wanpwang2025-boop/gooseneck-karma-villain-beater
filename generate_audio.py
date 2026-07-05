import os
import urllib.request
import urllib.parse
import time
import sys

# 設定輸出編碼為 UTF-8 以防 Windows 終端報錯
sys.stdout.reconfigure(encoding='utf-8') if hasattr(sys.stdout, 'reconfigure') else None

# 確保 audio/ 資料夾存在
os.makedirs('audio', exist_ok=True)

# 定義要產生的發音文字對照表 (廣東話/粵語)
voice_lines = {
    "shaman_start": "起契！奉請神明，打退小人！",
    "shaman_enter": "踏入結界！",
    "shaman_stress": "爽快發洩！",
    "shaman_head": "打你個小人頭，等你好人變豬頭！",
    "shaman_hand": "打你個小人手，等你有手無定抖！",
    "shaman_foot": "打你個小人腳，等你有路無得走！",
    "shaman_chest": "打你個小人胸，等你好人變狗熊！",
    "shaman_tiger": "祭完白虎，霉運消解，理智恢復！",
    "shaman_warning": "喂！唔好亂打神位啊！會折壽架！",
    "shaman_break": "恨人終恨己，業障上身啦！",
    "scream1": "哎呀！",
    "scream2": "好痛呀！",
    "scream3": "救命呀！",
    "scream4": "我不敢啦！",
    "scream5": "唔好打啦！"
}

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'
}

for filename, text in voice_lines.items():
    encoded_text = urllib.parse.quote(text)
    # 使用 Google 翻譯 TTS 粵語 (tl=zh-HK) 引擎下載語音
    url = f"https://translate.google.com/translate_tts?ie=UTF-8&q={encoded_text}&tl=zh-HK&client=tw-ob"
    dest_path = os.path.join('audio', f"{filename}.mp3")
    
    print(f"Downloading {filename}.mp3: {text}")
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req) as response:
            with open(dest_path, 'wb') as f:
                f.write(response.read())
        time.sleep(0.8) # 延遲防止被限制頻率
    except Exception as e:
        print(f"Error downloading {filename}: {e}")

print("All audio files generated successfully inside audio/ directory!")
