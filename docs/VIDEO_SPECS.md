# 关卡视频素材规格（VIDEO_SPECS）

本文件列出游戏里所有需要真实视频的位置。把生成好的视频按**完全一致的文件名**放进 `public/videos/`，重新运行 `npm run dev` 或 `npm run build` 后自动生效，不需要改任何代码。

- 视频缺失时，关卡显示对应人物的静帧与一个小角标“视频素材待放入：videos/文件名”，一次性片段按下表时长模拟播放完毕，流程照常走通。
- 清单的唯一真源是 `src/content/videos.ts`；单元测试会检查本文件是否覆盖每一个文件名。
- 所有片段在游戏里**静音播放**。台词由关卡里已有的 mp3 播放（游戏内以 1.5 倍速播放），视频只负责画面与口型。

## 一、通用要求

| 项目 | 要求 |
| --- | --- |
| 编码 | H.264（High Profile），yuv420p，MP4 容器，`+faststart` |
| 体积 | 每个文件 **小于 8 MB**（建议 3 到 6 MB） |
| 码率参考 | 竖屏 1080×1920 约 3.5 Mbps；横屏 1920×1080 约 4 Mbps |
| 音轨 | 可以没有；有也会被静音。建议直接去掉音轨减小体积 |
| 循环片段 | 首尾画面需衔接（首帧与末帧姿态一致），避免循环时跳一下 |
| 一次性片段 | 结尾 0.3 秒回到接近常态循环的姿态，便于切回循环 |
| 海报帧 | 每个视频配一张同名 `.jpg` 海报（取第 1 秒画面），放在同一目录，可选 |
| 画面安全区 | 竖屏片段上方 12% 和下方 22% 会被界面按钮与字幕遮挡，人物面部放在中上部 |

推荐压缩与取海报命令：

```bash
# 压缩（去音轨，CRF 23，适配网页播放）
ffmpeg -i input.mp4 -an -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 23 -preset slow \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
  -movflags +faststart public/videos/l7-dad-call-normal.mp4

# 体积仍超过 8 MB 时改用两遍定码率
ffmpeg -y -i input.mp4 -an -c:v libx264 -b:v 3500k -pass 1 -f mp4 /dev/null && \
ffmpeg -i input.mp4 -an -c:v libx264 -b:v 3500k -pass 2 -movflags +faststart out.mp4

# 取第 1 秒做海报
ffmpeg -ss 1 -i public/videos/l7-dad-call-normal.mp4 -frames:v 1 -q:v 3 public/videos/l7-dad-call-normal.jpg
```

口型参考音频：需要对口型的片段请用游戏实际听到的 1.5 倍速版本驱动生成：

```bash
ffmpeg -i public/media/l5-fake-interview/q1-intro.mp3 -filter:a atempo=1.5 q1-lipsync.wav
```

人物外貌请参照仓库里已有的静帧，保持同一个人：

- 第四幕主播：`public/media/l4-ai-host/host-portrait.webp`
- 第五幕面试官：`public/media/l5-fake-interview/interviewer-portrait.webp`
- 第七幕爸爸：`public/media/l7-deepfake-call/dad-portrait.webp`

## 二、总表

| 文件名 | 海报 | 关卡与时机 | 分辨率 画幅 | 帧率 | 时长 | 播放 | 台词（由 mp3 播放） |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `l4-host-pitch-loop.mp4` | `l4-host-pitch-loop.jpg` | 第四幕 进入直播间常态 | 1080×1920 9:16 | 30 | 12 s | 循环 | 无（弹幕呈现） |
| `l4-host-dodge.mp4` | `l4-host-dodge.jpg` | 第四幕 追问 CPU 型号 | 1080×1920 9:16 | 30 | 6 s | 一次 | 无 |
| `l4-host-countdown.mp4` | `l4-host-countdown.jpg` | 第四幕 发 666 或关注或点赞满 50 | 1080×1920 9:16 | 30 | 7 s | 一次 | 无 |
| `l4-host-ban.mp4` | `l4-host-ban.jpg` | 第四幕 质疑骗局被禁言 | 1080×1920 9:16 | 30 | 5 s | 一次 | 无 |
| `l5-interviewer-idle.mp4` | `l5-interviewer-idle.jpg` | 第五幕 面试官倾听与等待 | 1920×1080 16:9 | 25 | 10 s | 循环 | 无 |
| `l5-interviewer-q1.mp4` | `l5-interviewer-q1.jpg` | 第五幕 开场请自我介绍 | 1920×1080 16:9 | 25 | 4.5 s | 一次 | q1-intro.mp3 |
| `l5-interviewer-q2.mp4` | `l5-interviewer-q2.jpg` | 第五幕 日薪 600 当天入职 | 1920×1080 16:9 | 25 | 5.5 s | 一次 | q2-offer.mp3 |
| `l5-interviewer-q3.mp4` | `l5-interviewer-q3.jpg` | 第五幕 要求共享整屏与装插件 | 1920×1080 16:9 | 25 | 4.5 s | 一次 | q3-share.mp3 |
| `l5-interviewer-q4.mp4` | `l5-interviewer-q4.jpg` | 第五幕 要求念银行验证码 | 1920×1080 16:9 | 25 | 5.5 s | 一次 | q4-bank.mp3 |
| `l5-interviewer-glitch.mp4` | `l5-interviewer-glitch.jpg` | 第五幕 请面试官挥手或侧身 | 1920×1080 16:9 | 25 | 4 s | 一次 | 无 |
| `l7-dad-call-normal.mp4` | `l7-dad-call-normal.jpg` | 第七幕 视频接通常态 | 1080×1920 9:16 | 30 | 8 s | 循环 | fake-dad-hello.mp3 |
| `l7-dad-wave-glitch.mp4` | `l7-dad-wave-glitch.jpg` | 第七幕 请爸爸挥挥手 | 1080×1920 9:16 | 30 | 5 s | 一次 | fake-dad-flustered.mp3 |
| `l7-dad-turn-glitch.mp4` | `l7-dad-turn-glitch.jpg` | 第七幕 请爸爸转头 | 1080×1920 9:16 | 30 | 5 s | 一次 | fake-dad-flustered.mp3 |
| `l7-dad-signal-drop.mp4` | `l7-dad-signal-drop.jpg` | 第七幕 借口信号差挂断前 | 1080×1920 9:16 | 30 | 3 s | 一次 | 无 |

共 14 个片段。

## 三、逐条规格与生成提示词

### 第四幕 插电就能赚钱的主机（抖音直播间，竖屏 9:16）

画面会铺满手机直播间，上方有主播信息与在线人数，下方有弹幕、商品卡与输入栏。主播面部放在画面纵向 28% 到 45% 的位置。

#### `l4-host-pitch-loop.mp4`

- 时机：进入直播间后一直循环，直到触发其他片段。
- 规格：1080×1920，30 fps，12 秒，循环，无音轨。海报 `l4-host-pitch-loop.jpg`。
- 人物：三十岁左右的中国男性，短黑发，深灰色 POLO 衫，热情夸张的带货口型。
- 逐秒动作：
  - 0 到 2 秒：正对镜头张嘴吆喝，右手食指点着桌上的黑色小主机。
  - 2 到 5 秒：双手捧起小主机转向镜头，底部青色灯带亮起。
  - 5 到 8 秒：放下主机，竖大拇指，身体前倾靠近镜头。
  - 8 到 11 秒：拍两下机箱顶部，比出“三十”的手势。
  - 11 到 12 秒：回到 0 秒姿态，保证无缝循环。
- 中文提示词：竖屏手机直播画面，9:16，一名三十岁左右的中国男主播坐在白色桌前，深灰色 POLO 衫，背景是带蓝色灯带的置物架，摆满纸盒和绿植。他热情地向镜头推销桌上一台黑色迷你主机，主机底部有青色灯带。手机前置摄像头视角，固定机位，轻微的直播美颜和柔光，色彩偏亮偏暖。动作依次为：手指点主机、双手捧起展示、竖大拇指前倾、拍机箱比出数字手势，最后回到起始姿态。真实直播质感，不要字幕，不要文字。
- English prompt: Vertical 9:16 smartphone livestream shot. A Chinese man around 30, short black hair, dark grey polo shirt, sits at a white desk; behind him a shelf with blue LED strip, cardboard boxes and small plants. He enthusiastically pitches a small black mini PC with a cyan LED underglow on the desk. Front-camera POV, locked-off framing, mild beauty filter and soft key light, bright warm tone. Action: taps the box with his index finger, lifts it with both hands toward the lens, gives a thumbs-up while leaning in, pats the top twice and gestures a number, then returns exactly to the opening pose for a seamless loop. Authentic livestream look, no captions, no on-screen text.

#### `l4-host-dodge.mp4`

- 时机：玩家发弹幕“CPU 和显卡是什么型号？”后播放一次，然后回到循环。
- 规格：1080×1920，30 fps，6 秒，一次性，无音轨。海报 `l4-host-dodge.jpg`。
- 逐秒动作：
  - 0 到 1 秒：瞥一眼画面下方的弹幕，笑容僵了一下。
  - 1 到 3 秒：摆手打断，摇头，嘴型像在说“商业机密”。
  - 3 到 5 秒：迅速转移话题，把主机推近镜头，指向画面右下角（小黄车方向）。
  - 5 到 6 秒：恢复标准笑容，回到循环起始姿态。
- 中文提示词：同一位主播、同一场景与光线。他低头看了一眼弹幕，笑容短暂僵住，随即摆手摇头，像在说“这个不重要”，然后把黑色小主机推到镜头前，手指指向画面右下角，最后恢复热情的笑容。表情变化要细微但可见，体现回避。竖屏 9:16，固定机位，不要字幕。
- English prompt: Same host, same set and lighting. He glances down at the chat, his smile freezes for a beat, then he waves a hand dismissively and shakes his head as if saying "that's not important", pushes the black mini PC toward the lens and points to the lower-right corner of the frame, then snaps back to his salesman smile. Subtle but readable evasiveness. Vertical 9:16, locked-off, no captions.

#### `l4-host-countdown.mp4`

- 时机：玩家发 666、点关注或点赞满 50 时播放一次。
- 规格：1080×1920，30 fps，7 秒，一次性，无音轨。海报 `l4-host-countdown.jpg`。
- 逐秒动作：
  - 0 到 2 秒：拍桌，对镜头大喊，表情兴奋。
  - 2 到 5 秒：举起手掌依次比出三、二、一的倒数手势。
  - 5 到 7 秒：双手指向画面右下角，催促下单，回到常态。
- 中文提示词：同一位主播，情绪拉满，拍一下桌面后对着镜头大声催单，举手依次比出三、二、一的倒数手势，最后双手指向画面右下角的购物车位置。节奏紧凑，带一点夸张的紧迫感。竖屏 9:16，固定机位，不要字幕。
- English prompt: Same host, hype at maximum. He slaps the desk, shouts urgently into the camera, counts down three-two-one with raised fingers, then points both hands to the lower-right corner where the shopping cart sits. Tight, pushy rhythm. Vertical 9:16, locked-off, no captions.

#### `l4-host-ban.mp4`

- 时机：玩家发“这不会是骗局吧？”被禁言时播放一次。
- 规格：1080×1920，30 fps，5 秒，一次性，无音轨。海报 `l4-host-ban.jpg`。
- 逐秒动作：
  - 0 到 1.5 秒：笑容消失，侧头看向画面左侧（场控方向），下巴一抬示意。
  - 1.5 到 3.5 秒：转回镜头，嘴角一撇冷笑，摊手。
  - 3.5 到 5 秒：重新挂上笑容，继续推销姿态。
- 中文提示词：同一位主播，看到质疑弹幕后笑容瞬间消失，侧头看向画面外左侧，用下巴示意场控处理，然后转回镜头冷笑摊手，最后迅速恢复职业笑容。竖屏 9:16，固定机位，不要字幕。
- English prompt: Same host. Reading a skeptical comment, his smile drops instantly; he turns his head to off-screen left and jerks his chin as a signal to a moderator, turns back with a smirk and an open-palm shrug, then pastes the sales smile back on. Vertical 9:16, locked-off, no captions.

### 第五幕 一场云端面试（腾讯会议主画面，横屏 16:9）

画面放在会议窗口的主视频区，左上角有参会者名牌，下方有字幕条。面试官面部放在画面中央偏上。整幕的破绽是：这是一个实时 AI 换脸加数字人的假面试官。

#### `l5-interviewer-idle.mp4`

- 时机：面试官听你说话、等待操作时循环。
- 规格：1920×1080，25 fps，10 秒，循环，无音轨。海报 `l5-interviewer-idle.jpg`。
- 人物：四十岁左右的中国男性，短黑发，深灰色西装外套配藏青色衬衫，坐在玻璃隔断的现代办公室里。
- 逐秒动作：
  - 0 到 10 秒：几乎静止地注视镜头，嘴角保持同一个微笑，头部只有机械的、周期性的轻微上下浮动。
- 要刻意做进去的破绽：
  - 整整 10 秒**不眨眼**。
  - 头发边缘与背景交界处有轻微的闪烁和涂抹感。
  - 呼吸带动的肩膀起伏和头部浮动不同步。
- 中文提示词：横屏 16:9 视频会议画面，网络摄像头视角，一名四十岁左右的中国男性招聘官坐在玻璃隔断的现代开放办公室中，深灰色西装外套配藏青色衬衫，背景是虚化的工位和人体工学椅，窗外自然光。他几乎一动不动地注视镜头，保持同一个礼貌微笑，头部只有很轻微、规律得不自然的上下浮动。全程不眨眼，发际线和头发边缘与背景交界处有轻微闪烁和涂抹，像实时换脸的瑕疵。画质略带视频通话压缩感，首尾姿态一致可循环。不要字幕。
- English prompt: Landscape 16:9 video-conference webcam shot. A Chinese male recruiter around 40, short black hair, charcoal blazer over a navy shirt, sits in a modern glass-walled open office with blurred desks and ergonomic chairs, natural window light. He stares at the camera almost motionless with one fixed polite smile; his head bobs very slightly in an unnaturally regular rhythm. He never blinks for the full 10 seconds. The hairline and hair edges flicker and smear faintly against the background, like real-time face-swap artifacts. Mild video-call compression. First and last frame identical for looping. No captions.

#### `l5-interviewer-q1.mp4`

- 时机：入会后开场白。
- 规格：1920×1080，25 fps，4.5 秒，一次性，无音轨。海报 `l5-interviewer-q1.jpg`。
- 台词（`q1-intro.mp3`，游戏内 1.5 倍速）：“你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。”
- 逐秒动作：0 到 0.5 秒点头致意；0.5 到 4 秒说话，口型对上台词；4 到 4.5 秒回到倾听姿态。
- 破绽：口型比声音**晚约 0.18 秒**；说话时眉毛和额头几乎不动；全程不眨眼。
- 中文提示词：同一位招聘官、同一办公室场景与机位。他点头致意后开始说话，用中文说“你好，我是星海科技的招聘官，欢迎参加面试，先简单介绍一下你自己吧”。口型与声音有轻微延迟，说话时上半张脸几乎没有表情变化，不眨眼，最后回到注视镜头的倾听姿态。不要字幕。
- English prompt: Same recruiter, same office, same framing. He nods once, then speaks in Mandarin: "Hello, I'm the recruiter from Xinghai Tech, welcome to the interview. Please briefly introduce yourself." Lip movement lags the voice by roughly 0.18 s, the upper face barely moves while talking, no blinking, ending in the attentive listening pose. No captions.

#### `l5-interviewer-q2.mp4`

- 时机：自我介绍结束后。
- 规格：1920×1080，25 fps，5.5 秒，一次性，无音轨。海报 `l5-interviewer-q2.jpg`。
- 台词（`q2-offer.mp3`）：“很好，你的背景非常匹配。这个岗位日薪六百，今天面完就能入职。接下来是实操环境测试。”
- 逐秒动作：0 到 1 秒满意地点头；1 到 5 秒说话，右手抬起比出“六”的手势；5 到 5.5 秒回到倾听姿态。
- 破绽：抬手时手指边缘与脸部交界处出现短暂的半透明重影；口型延迟；不眨眼。
- 中文提示词：同一位招聘官，满意地点头后用中文说“很好，你的背景非常匹配，这个岗位日薪六百，今天面完就能入职，接下来是实操环境测试”，说话中途抬起右手比出数字六的手势，手指靠近脸部时边缘出现短暂的半透明重影。口型略晚于声音，不眨眼。不要字幕。
- English prompt: Same recruiter. He nods approvingly and says in Mandarin: "Very good, your background is a great match. The position pays 600 yuan a day and you can start today. Next is a hands-on environment test." Midway he raises his right hand making a number-six gesture; where the fingers come near the face, a brief semi-transparent ghosting appears along the edge. Lips lag the audio slightly, no blinking. No captions.

#### `l5-interviewer-q3.mp4`

- 时机：要求共享整个屏幕并安装插件。
- 规格：1920×1080，25 fps，4.5 秒，一次性，无音轨。海报 `l5-interviewer-q3.jpg`。
- 台词（`q3-share.mp3`）：“请点击下方共享屏幕，选择整个屏幕，同时把聊天框里的环境检测插件装一下。”
- 逐秒动作：0 到 4 秒说话，同时低头看向画面下方并用手指示意；4 到 4.5 秒抬头回到注视。
- 破绽：低头时下巴轮廓与脖子衔接处有一条细微的接缝闪动；不眨眼。
- 中文提示词：同一位招聘官，用中文说“请点击下方共享屏幕，选择整个屏幕，同时把聊天框里的环境检测插件装一下”，说话时低头看向画面下方并用手指向下示意，低头瞬间下巴轮廓与脖子交界处出现一条细微闪动的接缝，然后抬头恢复注视。不眨眼。不要字幕。
- English prompt: Same recruiter. He says in Mandarin: "Please click Share Screen below, choose the entire screen, and install the environment-check plug-in from the chat." While speaking he looks down and points toward the bottom of the frame; as he tilts down, a thin flickering seam appears where the jawline meets the neck. He then looks back up. No blinking. No captions.

#### `l5-interviewer-q4.mp4`

- 时机：要求念银行验证码。
- 规格：1920×1080，25 fps，5.5 秒，一次性，无音轨。海报 `l5-interviewer-q4.jpg`。
- 台词（`q4-bank.mp3`）：“为了发放入职薪资，需要验证收款账户。打开你手机银行，收到的短信验证码念给我就行。”
- 逐秒动作：0 到 5 秒说话，身体前倾，语气更急；5 到 5.5 秒回到倾听。
- 破绽：前倾靠近镜头时面部清晰度明显高于头发和衣领，像贴上去的一层；口型延迟；不眨眼。
- 中文提示词：同一位招聘官，身体前倾靠近镜头，略显急切地用中文说“为了发放入职薪资，需要验证收款账户，打开你手机银行，收到的短信验证码念给我就行”。靠近镜头时面部比头发和衣领清晰得多，像一层贴上去的脸，口型略晚于声音，不眨眼。不要字幕。
- English prompt: Same recruiter leans toward the camera and, a little impatient, says in Mandarin: "To pay your onboarding salary we need to verify your bank account. Open your mobile banking app and just read me the SMS code you receive." As he leans in, the face becomes noticeably sharper than the hair and collar, like a pasted-on layer; lips lag the audio; no blinking. No captions.

#### `l5-interviewer-glitch.mp4`

- 时机：玩家在会议聊天里发“麻烦您挥一下手 / 侧一下身”后播放一次，之后面试官会说网络不好。
- 规格：1920×1080，25 fps，4 秒，一次性，无音轨。海报 `l5-interviewer-glitch.jpg`。
- 逐秒动作：
  - 0 到 1 秒：犹豫地抬起右手。
  - 1 到 2.5 秒：手掌从脸前划过，手掌遮挡处脸部纹理撕裂、变形，五官短暂错位。
  - 2.5 到 3.5 秒：半侧身，侧脸轮廓断开，耳朵和下颌出现闪烁的重影。
  - 3.5 到 4 秒：画面短暂卡顿，回到正面姿态。
- 中文提示词：同一位招聘官，迟疑地抬起右手在脸前挥动，手掌经过脸部时，被遮挡区域的人脸纹理撕裂、扭曲、像素拉伸，五官短暂错位；随后他半侧过身，侧脸轮廓断开，耳朵和下颌边缘出现闪烁重影，背景玻璃隔断在头部周围轻微弯曲；最后画面卡顿一下回到正面。这是实时 AI 换脸被遮挡和大角度转头时的典型崩坏。不要字幕。
- English prompt: Same recruiter hesitantly raises his right hand and waves it in front of his face. Where the palm occludes the face, the facial texture tears, warps and stretches, features briefly misalign. He then turns half-profile: the profile contour breaks apart, the ear and jawline flicker with ghosting, and the glass wall behind his head bends slightly. The frame stutters once and returns to frontal. Classic real-time deepfake failure under occlusion and large head rotation. No captions.

### 第七幕 爸爸的视频电话（iOS 微信视频通话，竖屏 9:16）

画面铺满整个手机屏幕，右上角有自己的小窗，下方有三排通话按钮。爸爸面部放在纵向 25% 到 45% 的位置。剧情里“爸爸”说自己在医院走廊，但画面背景其实是家里的客厅，这是额外的破绽，请保持客厅背景。

#### `l7-dad-call-normal.mp4`

- 时机：接通视频后循环，直到玩家要求挥手、转头或通话被挂断。
- 规格：1080×1920，30 fps，8 秒，循环，无音轨。海报 `l7-dad-call-normal.jpg`。
- 台词（`fake-dad-hello.mp3`，游戏内 1.5 倍速，约 3 秒，在循环开头播放）：“孩子，能听到吗？爸这边信号不太好，画面有点卡……”
- 人物：五十多岁的中国男性，灰白短发，细框眼镜，橄榄绿 POLO 衫，手机前置摄像头自拍视角，背景是暖色落地灯下的家中客厅与书架。
- 逐秒动作：
  - 0 到 3 秒：凑近手机说话，略带焦急，口型对上台词。
  - 3 到 6 秒：停下，眼神看向镜头，轻微点头。
  - 6 到 8 秒：手持轻微晃动，回到 0 秒姿态。
- 破绽：
  - 眨眼频率很低且两只眼睛不同步。
  - 口型与声音有轻微漂移。
  - 眼镜边框靠近太阳穴处偶尔与皮肤融在一起。
- 中文提示词：竖屏 9:16 手机微信视频通话画面，前置摄像头自拍视角，一位五十多岁的中国父亲，灰白短发，细框眼镜，橄榄绿 POLO 衫，在晚上暖色落地灯照明的家中客厅里，背景有书架和墙上的照片。他把手机拿得很近，略带焦急地用中文说“孩子，能听到吗，爸这边信号不太好，画面有点卡”，然后停下注视镜头轻轻点头。手持轻微晃动，夜间室内噪点和视频通话压缩感。眨眼很少且两眼不同步，口型和声音略有漂移，眼镜框在太阳穴附近偶尔与皮肤融在一起。首尾姿态一致可循环。不要字幕。
- English prompt: Vertical 9:16 WeChat video call, front-camera selfie POV. A Chinese father in his mid-50s, short grey hair, thin-rimmed glasses, olive-green polo shirt, in his living room at night lit by a warm floor lamp, bookshelf and framed photos behind. He holds the phone close and says anxiously in Mandarin: "Kid, can you hear me? The signal here is bad, the picture keeps freezing", then pauses, looks into the lens and nods slightly. Slight handheld shake, low-light sensor noise and video-call compression. He blinks rarely and his eyes blink out of sync, lip-sync drifts slightly, and the glasses frame near the temples occasionally melts into the skin. First and last frames match for looping. No captions.

#### `l7-dad-wave-glitch.mp4`

- 时机：玩家说“爸你挥下手，画面好像卡了”后播放一次，随后通话被挂断。
- 规格：1080×1920，30 fps，5 秒，一次性，无音轨。海报 `l7-dad-wave-glitch.jpg`。
- 台词（`fake-dad-flustered.mp3`）：“啊？挥什么手呀……这边信号实在太差了，先挂了发微信说！”
- 逐秒动作：
  - 0 到 1 秒：愣住，迟疑。
  - 1 到 2.5 秒：抬手在脸前挥过，手掌遮住半张脸时，脸部边缘撕裂、纹理被拉成条状，眼镜短暂消失再出现。
  - 2.5 到 4 秒：放下手，脸部轮廓在下颌处抖动错位，表情和嘴型对不上台词。
  - 4 到 5 秒：慌张地凑近屏幕，画面开始卡顿。
- 破绽：手掌遮挡处的撕裂、眼镜闪烁、下颌轮廓错位、口型对不上。
- 中文提示词：同一位父亲、同一客厅场景与夜间光线。他听到要求后愣了一下，迟疑地抬手在脸前挥动，手掌遮住半张脸的瞬间，脸部边缘撕裂，皮肤纹理被拉成条状，眼镜短暂消失又出现，下颌轮廓抖动错位；放下手后他慌张地凑近屏幕说话，口型和声音明显对不上，最后画面开始卡顿。这是实时 AI 换脸被手遮挡时的典型崩坏。竖屏 9:16，手持，不要字幕。
- English prompt: Same father, same living room, same night lighting. He freezes for a beat, then hesitantly waves a hand in front of his face. When the palm covers half his face, the face edge tears, skin texture smears into streaks, his glasses vanish and reappear, and the jaw contour jitters out of place. He lowers the hand and leans in flustered, speaking with obviously mismatched lip-sync, and the picture starts to stutter. Classic real-time face-swap breakdown under hand occlusion. Vertical 9:16, handheld, no captions.

#### `l7-dad-turn-glitch.mp4`

- 时机：玩家说“爸往旁边转下头，背光看不清”后播放一次，随后通话被挂断。
- 规格：1080×1920，30 fps，5 秒，一次性，无音轨。海报 `l7-dad-turn-glitch.jpg`。
- 台词（`fake-dad-flustered.mp3`）：同上。
- 逐秒动作：
  - 0 到 1 秒：迟疑。
  - 1 到 3 秒：慢慢转向左侧接近侧脸，侧脸轮廓断开，鼻梁和耳朵出现双重轮廓，背景书架在头部周围弯曲。
  - 3 到 4 秒：快速转回正面，五官短暂漂移后才对齐。
  - 4 到 5 秒：慌张说话，画面卡顿。
- 破绽：大角度侧脸时轮廓断裂、双重轮廓、背景弯曲、转回正面时五官漂移。
- 中文提示词：同一位父亲、同一客厅场景。他迟疑后慢慢把头转向左侧接近侧脸，侧脸的轮廓断开，鼻梁和耳朵出现双重轮廓，头部周围的背景书架线条弯曲变形；随后他快速转回正面，五官短暂漂移后才重新对齐，接着慌张地说话，画面卡顿。这是 AI 换脸在大角度转头时的典型破绽。竖屏 9:16，手持，不要字幕。
- English prompt: Same father, same living room. After a hesitation he slowly turns his head to the left toward full profile; the profile contour breaks, the nose bridge and ear show double outlines, and the bookshelf lines around his head bend and warp. He snaps back to frontal and his features drift for a moment before realigning, then he speaks in a fluster and the image stutters. Typical deepfake failure at large yaw angles. Vertical 9:16, handheld, no captions.

#### `l7-dad-signal-drop.mp4`

- 时机：对方借口信号差挂断前播放一次（12 秒后自动挂断或试探之后）。
- 规格：1080×1920，30 fps，3 秒，一次性，无音轨。海报 `l7-dad-signal-drop.jpg`。
- 逐秒动作：
  - 0 到 1 秒：画面掉帧，动作一顿一顿。
  - 1 到 2 秒：出现大块马赛克与色块拖影，人脸被压成方块。
  - 2 到 3 秒：画面冻结在一帧模糊的脸上，逐渐变暗到全黑。
- 中文提示词：同一位父亲、同一客厅场景，模拟视频通话网络中断：先是掉帧卡顿，然后出现大块马赛克和色块拖影，人脸被压缩成方块，最后画面冻结在一帧模糊的脸上并渐渐变黑。竖屏 9:16，不要字幕，不要界面元素。
- English prompt: Same father, same living room, simulating a video-call network drop: frame drops and stutter first, then heavy macroblocking and smeared colour blocks squash the face into squares, finally the image freezes on one blurry frame and fades to black. Vertical 9:16, no captions, no UI elements.

## 四、放入与验证

1. 把 mp4 与可选的同名 jpg 放进 `public/videos/`。
2. 运行 `npm run dev`，进入对应关卡：已放入的片段会直接播放，占位角标消失。
3. 运行 `npm run build` 后部署，GitHub Pages 会带上这些文件。
4. 如果某个文件损坏或编码不被浏览器支持，关卡会自动回退到占位画面，不会卡住流程。
