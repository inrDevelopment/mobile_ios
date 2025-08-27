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

type ClassificatorScreenNavigationProp = DrawerNavigationProp<
  RootListType,
  "Classificators"
>;

interface ClassificatorScreenProps {
  navigation: ClassificatorScreenNavigationProp;
}

const ClassificatorScreen = ({ navigation }: ClassificatorScreenProps) => {
  const isFocused = useIsFocused();
  const [classificatorList, setClassificatorList] = useState<Bulletin[]>([]);
  const [page, setPage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchInitialClassificators = async () => {
      try {
        setLoading(true);
        const classificators = await fetchBulletins(0, [3]);

        if (classificators.data.success) {
          const list: Bulletin[] = classificators.data.data.list;
          setClassificatorList(list);
          setPage(0);
          setHasMore(list.length > 0);
        }
      } catch (error: any) {
        Alert.alert("Erro", "Não foi possível carregar os classificadores.");
        console.warn("Erro no fetchInitialBulletins:", error.message);
      } finally {
        setLoading(false);
      }
    };

    if (isFocused) {
      fetchInitialClassificators();
    }
  }, [isFocused]);

  const loadMoreClassificators = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const newPage = page + 1;
      const classificators = await fetchBulletins(newPage, [3]);

      if (classificators.data.success) {
        setClassificatorList((prev) => {
          const newClassificators = classificators.data.data.list.filter(
            (novo: Bulletin) => !prev.some((item) => item.id === novo.id)
          );

          if (newClassificators.length === 0) {
            setHasMore(false);
            return prev;
          }

          setPage(newPage);
          return [...prev, ...newClassificators];
        });
      }
    } catch (error: any) {
      Alert.alert("Erro", "Não foi possível carregar mais classificadores.");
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

      {classificatorList.length > 0 ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {classificatorList.map((item) => (
            <View key={item.id} style={style.itemContainer}>
              <TouchableOpacity
                style={style.itemTouchable}
                onPress={() => {
                  navigation.navigate("ClassificatorItem", {
                    classificadorId: item.id,
                  });
                }}
              >
                <Text style={style.itemTitle}>{item.titulo}</Text>
              </TouchableOpacity>
            </View>
          ))}

          {hasMore ? (
            <TouchableOpacity
              style={[style.buttonContainer, loadingMore && { opacity: 0.6 }]}
              onPress={loadMoreClassificators}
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
                Você já viu todos os classificadores disponíveis.
              </Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={{ alignItems: "center", marginTop: 40 }}>
          <Text
            style={{
              color: Colors.primary.dark,
              fontSize: 20,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            Nenhum classificador encontrado no momento.
          </Text>
        </View>
      )}
    </Container>
  );
};

export default ClassificatorScreen;
