export const contact = { email: '1521351494@qq.com', phone: '18382350314' }

export const productionStages = ['剧本拆解', '视觉设定', '分镜设计', 'AI 镜头生成', '后期剪辑']

export const projects = [
  {
    id: 'night', title: '昭词', type: '现代动作短片 · 第一集', image: 'zhaoci-cover.webp',
    video: 'zhaoci-episode-01-credit.mp4',
    alt: '沈昭与陆星辞在夜景餐厅对视，陆星辞手持酒杯',
    summary: '一场从高层餐厅展开的护送突围。追逃穿过后勤通道，一直逼近观光电梯。',
    focus: '用动作方向、近景反应和落点剪辑维持狭窄空间里的连续性，让观众始终看得清谁在追、谁在撤。',
    tasks: ['剧本与分镜', '动作镜头生成', '剪辑']
  },
  {
    id: 'school', title: '校园丧尸预告', type: '真人向 · 灾难预告', image: 'school.webp',
    video: 'school-full-credit.mp4',
    alt: '两名学生在操场上遇到正在逼近的人群',
    summary: '韩国校园的日常被突发感染打断，走廊和操场成为求生现场。',
    focus: '独立完成分镜、素材生成、剪辑与调色，用一致的校服与光色串起校园日常和灾难段落。',
    tasks: ['分镜脚本', '人物一致性', '剪辑调色']
  },
  {
    id: 'invasion', title: 'The Living invasion', type: '风格化 3D 动画', image: 'invasion.webp',
    video: 'invasion-v2-credit.mp4',
    alt: '抱着小橘猫的男孩站在亡者城的大厅里',
    summary: '在人人天生没有心跳的亡者城，一个抱着小橘猫的活人男孩意外闯入。',
    focus: '围绕风格化角色、表情和镜头节奏组织叙事，让两个世界的规则在人物反应里自然显现。',
    tasks: ['角色与场景', '镜头生成', '成片剪辑']
  },
  {
    id: 'rift', title: '界隙', type: '奇幻短片预告', image: 'rift.webp',
    video: 'rift-v2-credit.mp4',
    alt: '人物悬浮在蓝紫色异象中央',
    summary: '用空间异象与人物反应构建世界观，保留预告片的悬念。',
    focus: '负责剧本与分镜，使用即梦和 Midjourney 生成素材，并完成剪辑、调色和音效合成。',
    tasks: ['剧本与分镜', '奇幻视觉', '音效合成']
  },
  {
    id: 'ashes', title: '烬中辞', type: '古风重生短剧', image: 'jizhongci-cover.webp', portraitCover: true,
    video: 'ashes-full-credit.mp4',
    alt: '两位古装人物在灯火下相对，女子面前是一只瓷碗',
    summary: '围绕重生题材改编剧本，设计分集推进与悬念。',
    focus: '借助正负向提示词控制人物表演，逐镜筛选素材，完成剪辑、调色、音效与字幕。',
    tasks: ['剧本改编', '人物表演', '后期制作']
  }
]

export const strengths = [
  { icon: 'script', title: '剧本创作', text: '拆解叙事节拍，确定人物动机和场景目标，把剧本转成可执行的镜头任务。' },
  { icon: 'frame', title: '分镜设计', text: '用景别、视线和动作方向组织镜头，让文戏有停顿，动作场面有清晰的空间关系。' },
  { icon: 'motion', title: 'AI 视频制作', text: '通过参考图、提示词与分段生成，控制人物、场景、光影和镜头运动的一致性。' },
  { icon: 'edit', title: '后期剪辑', text: '筛选与校验生成素材，用剪辑、调色、音效和字幕完成交付。' }
]
