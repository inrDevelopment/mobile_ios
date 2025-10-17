import { Bulletin } from "../../interfaces";

export type RootListType = {
  Home: undefined;
  Classificators: { classificator: Bulletin };
  Boletins: { boletim: Bulletin };
  BulletimItem: { boletimId: number };
  ClassificatorItem: { classificadorId: number };
  LogIn: undefined;
  RetrievePassword: undefined;
  Favorites: undefined;
};
