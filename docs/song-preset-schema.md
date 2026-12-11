# Song Preset JSON v1

UTF-8 JSON 파일을 사용합니다. 단일 프리셋은 `schema`가 `blues-backing-studio`, `version`이 숫자 `1`, `type`이 `preset`이며 `preset` 객체를 포함합니다. 전체 백업은 같은 schema/version에 `type: "library"`와 `presets` 배열을 사용합니다. 백업 가져오기는 검증 후 사용자 확인을 거쳐 라이브러리 전체를 교체합니다. 단일 프리셋은 새 ID로 추가됩니다.

## 프리셋 객체

- `id`: 비어 있지 않은 문자열. 파일 간 중복을 피할 고유값을 권장합니다.
- `name`: 필수 문자열(공백 제외 1~120자). `artist`: 선택 문자열(최대 120자).
- `state.values`: `style`은 `shuffle`, `slow`, `straight` 중 하나, `key`는 C=0부터 B=11까지의 정수, `bpm`은 40~220 숫자, `length`는 `"8"`, `"12"`, `"16"`, `"custom"` 중 하나입니다. 템플릿일 때 실제 마디 수가 일치해야 합니다.
- `state.bars`: 1~128개 배열. 각 마디는 `c`(기준 Key로부터 0~11 반음), `b`(베이스 패턴 이름), `d`(드럼 패턴 이름), `crash`(boolean), `offset`(드럼 패턴 내 마디 번호, 0부터)입니다. 각 패턴 이름은 아래 사전에 존재해야 합니다.
- `state.basses`: 패턴 이름을 키로, `[박 위치, 코드 루트 기준 반음, 길이(박)]` 배열을 값으로 갖습니다. 길이는 생략할 수 있습니다. 박 위치는 0 이상 4 미만입니다. 코드와 기준 Key를 변경하면 상대 음정이 함께 조옮김됩니다.
- `state.drums`: 패턴 이름을 키로, `{ "length": 마디 수, "events": [[박 위치, MIDI 음번호, 벨로시티], ...] }`를 값으로 갖습니다. 박 위치는 패턴 시작부터의 박 수, 음번호는 0~127, 벨로시티는 1~127입니다. 타이밍은 셔플을 포함한 실제 박 위치입니다.
- `state.range`: 0부터 시작하는 `[첫 마디, 마지막 마디]` 배열입니다.
- `state.checks`: `quick`, `intro`, `loop`, `ending`, `metronome`의 boolean 값입니다.
- 선택 필드: `state.values`의 `bass`, `drum`(0~100), `internalDrumVolume`(0~300), `internalKit`(0, 8, 16, 32, 40)과 `state.checks`의 `bm`, `dm`(음소거 boolean)으로 반주 음량과 드럼 키트를 보존할 수 있습니다. 앱에서 저장한 프리셋에는 이 값이 포함됩니다.
- 선택 필드 `state.articulation`은 `{ "tone": 5, "short": 96, "long": 96, "release": 16 }` 형태입니다. Tone은 0~100%, short/long은 10~100%, release는 0~300ms입니다. 이전 v1 파일처럼 이 필드를 생략해도 불러올 수 있습니다.

파일에 포함한 패턴은 이름 그대로 복원하며, 누락된 기본 패턴은 앱의 기본값으로 보완됩니다. 충돌을 피하려면 사용자 패턴에 고유한 이름을 사용하세요. 오디오 장치, 출력 설정, 녹음 파일은 포함하지 않습니다. 전체 파일을 검증한 뒤에만 저장하므로 형식 오류는 기존 라이브러리를 변경하지 않습니다.

예시는 [song-preset-example.json](song-preset-example.json)입니다.
