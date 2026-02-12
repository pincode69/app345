import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

type Props = {
  title: string;
  showAddBtn?: boolean;
  onAddPress?: () => void;
  isGift?: boolean;
};

export default function HeaderComponent({
  title = "",
  showAddBtn = true,
  onAddPress = () => {},
}: Props) {

  return (
    <View style={styles.container}>

      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
      </View>

      {showAddBtn && (
        <TouchableOpacity onPress={onAddPress} style={styles.addBtn}>
          <Text style={styles.addIcon}>＋</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
  },
  center: {
  },
  menuBtn: {
  },
  menuIcon: {
  },
  title: {
  },
  addBtn: {
  },
  addIcon: {
  },
  giftBtn: {
  },
  giftText: {
  },
});
