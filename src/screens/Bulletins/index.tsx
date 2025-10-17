// import { DrawerNavigationProp } from "@react-navigation/drawer";
// import { useIsFocused } from "@react-navigation/native";
// import { Image } from "expo-image";
// import { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   ScrollView,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { Container } from "../../components/Container";
// import Colors from "../../constants/Colors";
// import { Bulletin } from "../../interfaces";
// import { RootListType } from "../../navigation/root";
// import { fetchBulletins } from "../../services/bulletins";
// import { style } from "./style";

// type BulletinScreenNavigationProp = DrawerNavigationProp<
//   RootListType,
//   "Bulletins"
// >;

// interface BulletinScreenProps {
//   navigation: BulletinScreenNavigationProp;
// }

// const BulletinsScreen = ({ navigation }: BulletinScreenProps) => {
//   const isFocused = useIsFocused();
//   const [boletimList, setBoletimList] = useState<Bulletin[]>([]);
//   const [page, setPage] = useState<number>(0);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [loadingMore, setLoadingMore] = useState(false);
//   const [hasMore, setHasMore] = useState(true);

//   useEffect(() => {
//     const fetchInitialBulletins = async () => {
//       try {
//         setLoading(true);
//         const boletins = await fetchBulletins(0, [1, 2]);

//         if (boletins.data.success) {
//           const list: Bulletin[] = boletins.data.data.list;
//           setBoletimList(list);
//           setPage(0);
//           setHasMore(list.length > 0);
//         }
//       } catch (error: any) {
//         Alert.alert("Erro", "Não foi possível carregar os boletins.");
//         console.warn("Erro no fetchInitialBulletins:", error.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (isFocused) {
//       fetchInitialBulletins();
//     }
//   }, [isFocused]);

//   const loadMoreBulletins = async () => {
//     if (loadingMore || !hasMore) return;

//     try {
//       setLoadingMore(true);
//       const newPage = page + 1;
//       const boletins = await fetchBulletins(newPage, [1, 2]);

//       if (boletins.data.success) {
//         setBoletimList((prev) => {
//           const newBulletins = boletins.data.data.list.filter(
//             (novo: Bulletin) => !prev.some((item) => item.id === novo.id)
//           );

//           if (newBulletins.length === 0) {
//             setHasMore(false);
//             return prev;
//           }

//           setPage(newPage);
//           return [...prev, ...newBulletins];
//         });
//       }
//     } catch (error: any) {
//       Alert.alert("Erro", "Não foi possível carregar mais boletins.");
//       console.warn("Erro no loadMoreBulletins:", error.message);
//     } finally {
//       setLoadingMore(false);
//     }
//   };

//   if (loading) {
//     return (
//       <View style={{ flex: 1, alignItems: "center", marginTop: 150 }}>
//         <Image
//           source={require("../../../assets/loading.gif")}
//           style={{ height: 200, width: 200 }}
//         />
//       </View>
//     );
//   }

//   return (
//     <Container>
//       <Text style={style.title}>Últimas Publicações</Text>

//       {boletimList.length > 0 ? (
//         <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
//           {boletimList.map((item) => (
//             <View key={item.id} style={style.itemContainer}>
//               <TouchableOpacity
//                 style={style.itemTouchable}
//                 onPress={() => {
//                   navigation.navigate("BulletinItem", { boletimId: item.id });
//                 }}
//               >
//                 <Text style={style.itemTitle}>{item.titulo}</Text>
//               </TouchableOpacity>
//             </View>
//           ))}

//           {hasMore ? (
//             <TouchableOpacity
//               style={[style.buttonContainer, loadingMore && { opacity: 0.6 }]}
//               onPress={loadMoreBulletins}
//               disabled={loadingMore}
//             >
//               {loadingMore ? (
//                 <ActivityIndicator size="small" color={Colors.primary.title} />
//               ) : (
//                 <Text style={style.buttonText}>Clique Aqui para ver mais</Text>
//               )}
//             </TouchableOpacity>
//           ) : (
//             <View style={{ alignItems: "center", marginVertical: 20 }}>
//               <Text
//                 style={{
//                   color: Colors.primary.dark,
//                   fontSize: 20,
//                   fontWeight: 600,
//                 }}
//               >
//                 Você já viu todos os boletins disponíveis.
//               </Text>
//             </View>
//           )}
//         </ScrollView>
//       ) : (
//         <View style={{ alignItems: "center", marginTop: 40 }}>
//           <Text style={{ color: Colors.primary.title }}>
//             Nenhum boletim encontrado no momento.
//           </Text>
//         </View>
//       )}
//     </Container>
//   );
// };

// export default BulletinsScreen;
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useIsFocused } from "@react-navigation/native";
import axios from "axios";
import { useEffect, useState } from "react";
import { Alert, FlatList, Text, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import { Container } from "../../components/Container";
import SkeletonItem from "../../components/SkeletonView";
import { BASE_API_BULLETINS_NOT_LOGGED } from "../../constants/api";
import { RootListType } from "../../navigation/root";
import { style } from "./style";

type bulletimScreenNavigationProp = DrawerNavigationProp<
  RootListType,
  "Boletins"
>;

interface bulletimScreenProps {
  navigation: bulletimScreenNavigationProp;
}

const BulletinsScreen = ({ navigation }: bulletimScreenProps) => {
  const isFocused = useIsFocused();
  const [boletimList, setBoletimList] = useState<any[]>([]);
  const [page, setPage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let cancelTokenSource = axios.CancelToken.source();

    const initialSetup = async () => {
      try {
        setLoading(true);
        setPage(0);

        const bulletimObj = {
          numero: null,
          boletim_tipo_id: [1, 2],
          data: null,
          limite: 10,
          pagina: 0,
        };

        const boletins = await axios.post(
          BASE_API_BULLETINS_NOT_LOGGED,
          bulletimObj,
          { timeout: 20000, cancelToken: cancelTokenSource.token }
        );

        if (boletins.data.success) {
          setBoletimList(boletins.data.data.list);
        }
      } catch (error: any) {
        if (axios.isCancel(error)) {
          console.log("Requisição cancelada:", error.message);
        } else {
          Alert.alert(
            "Erro",
            "Ocorreu um erro ao carregar os dados. Por favor, tente novamente."
          );
          console.warn("Erro no initialSetup:", error.message);
        }
      } finally {
        setLoading(false);
      }
    };

    initialSetup();

    return () => {
      cancelTokenSource.cancel("Componente desmontado");
    };
  }, [isFocused]);

  const loadMoreBulletins = async () => {
    try {
      const newPage = page + 1;

      const bulletimObj = {
        numero: null,
        boletim_tipo_id: [1, 2],
        data: null,
        limite: 10,
        pagina: newPage,
      };

      const boletins = await axios.post(
        BASE_API_BULLETINS_NOT_LOGGED,
        bulletimObj,
        { timeout: 20000 }
      );

      if (boletins.data.success) {
        const newBulletins = boletins.data.data.list;

        const filtered = newBulletins.filter(
          (novo: any) => !boletimList.some((item) => item.id === novo.id)
        );

        setBoletimList((prev) => [...prev, ...filtered]);
        setPage(newPage);
      }
    } catch (error: any) {
      Alert.alert(
        "Erro",
        "Ocorreu um erro ao carregar mais boletins. Por favor, tente novamente."
      );
      console.warn("Erro no loadMoreBulletins:", error.message);
    }
  };

  return (
    <Container>
      {loading && boletimList.length === 0 ? (
        <View style={{ marginTop: 40 }}>
          <SkeletonItem />
          <SkeletonItem />
          <SkeletonItem />
        </View>
      ) : (
        <FlatList
          data={boletimList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Animatable.View
              style={style.itemContainer}
              animation="fadeInLeft"
              duration={4000}
            >
              <TouchableOpacity
                style={style.itemTouchable}
                onPress={() =>
                  navigation.navigate("BulletimItem", { boletimId: item.id })
                }
              >
                <Text style={style.itemTitle}>{item.titulo}</Text>
              </TouchableOpacity>
            </Animatable.View>
          )}
          ListHeaderComponent={
            <Text style={style.title}>Últimas Publicações</Text>
          }
          ListFooterComponent={
            <TouchableOpacity
              style={style.buttonContainer}
              onPress={loadMoreBulletins}
            >
              <Text style={style.buttonText}>Clique Aqui para ver mais</Text>
            </TouchableOpacity>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </Container>
  );
};

export default BulletinsScreen;
