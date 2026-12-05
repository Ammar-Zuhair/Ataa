import { useVideoPlayer, VideoView } from 'expo-video';
import { View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';

export function IntroVideo() {
  const player = useVideoPlayer(require('../../assets/intro.mp4'), (video) => {
    video.muted = true;
  });
  return (
    <View>
      <VideoView
        player={player}
        nativeControls
        style={styles.video}
        contentFit="contain"
      />
      <Copy muted>
        مقدمة شعار عطاء: يدان وقلب ونبتة ثم الشعار. التشغيل يدوي؛ ليست توثيق
        تنفيذ حالة.
      </Copy>
    </View>
  );
}
