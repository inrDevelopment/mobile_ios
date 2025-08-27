import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useIsFocused } from "@react-navigation/native";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Container } from "../../components/Container";
import Colors from "../../constants/Colors";
import { Bulletin } from "../../interfaces";
import { RootListType } from "../../navigation/root";
import { fetchBulletins } from "../../services/bulletins";
import { style } from "./style";

type BulletinScreenNavigationProp = DrawerNavigationProp<
  RootListType,
  "Bulletins"
>;

interface BulletinScreenProps {
  navigation: BulletinScreenNavigationProp;
}

const BulletinsScreen = ({ navigation }: BulletinScreenProps) => {
  const isFocused = useIsFocused();
  const [boletimList, setBoletimList] = useState<Bulletin[]>([]);
  const [page, setPage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchInitialBulletins = async () => {
      try {
        setLoading(true);
        const boletins = await fetchBulletins(0, [1, 2]);

        if (boletins.data.success) {
          const list: Bulletin[] = boletins.data.data.list;
          setBoletimList(list);
          setPage(0);
          setHasMore(list.length > 0);
        }
      } catch (error: any) {
        Alert.alert("Erro", "Não foi possível carregar os boletins.");
        console.warn("Erro no fetchInitialBulletins:", error.message);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      fetchInitialBulletins();
    }
  }, [isFocused]);

  const loadMoreBulletins = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const newPage = page + 1;
      const boletins = await fetchBulletins(newPage, [1, 2]);

      if (boletins.data.success) {
        setBoletimList((prev) => {
          const newBulletins = boletins.data.data.list.filter(
            (novo: Bulletin) => !prev.some((item) => item.id === novo.id)
          );

          if (newBulletins.length === 0) {
            setHasMore(false);
            return prev;
          }

          setPage(newPage);
          return [...prev, ...newBulletins];
        });
      }
    } catch (error: any) {
      Alert.alert("Erro", "Não foi possível carregar mais boletins.");
      console.warn("Erro no loadMoreBulletins:", error.message);
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", marginTop: 150 }}>
        <Image
          source={require("../../../assets/loading.gif")}
          style={{ height: 200, width: 200 }}
        />
      </View>
    );
  }

  return (
    <Container>
      <Text style={style.title}>Últimas Publicações</Text>

      {boletimList.length > 0 ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {boletimList.map((item) => (
            <View key={item.id} style={style.itemContainer}>
              <TouchableOpacity
                style={style.itemTouchable}
                onPress={() => {
                  navigation.navigate("BulletinItem", { boletimId: item.id });
                }}
              >
                <Text style={style.itemTitle}>{item.titulo}</Text>
              </TouchableOpacity>
            </View>
          ))}

          {hasMore ? (
            <TouchableOpacity
              style={[style.buttonContainer, loadingMore && { opacity: 0.6 }]}
              onPress={loadMoreBulletins}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <ActivityIndicator size="small" color={Colors.primary.title} />
              ) : (
                <Text style={style.buttonText}>Clique Aqui para ver mais</Text>
              )}
            </TouchableOpacity>
          ) : (
            <View style={{ alignItems: "center", marginVertical: 20 }}>
              <Text
                style={{
                  color: Colors.primary.dark,
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                Você já viu todos os boletins disponíveis.
              </Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={{ alignItems: "center", marginTop: 40 }}>
          <Text style={{ color: Colors.primary.title }}>
            Nenhum boletim encontrado no momento.
          </Text>
        </View>
      )}
    </Container>
  );
};

export default BulletinsScreen;
