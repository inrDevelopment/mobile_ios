import { Bulletin } from "../../interfaces";

export type RootListType = {
  Home: undefined;
  Classificators: { classificator: Bulletin };
  Bulletins: { boletim: Bulletin };
  BulletinItem: { boletimId: number };
  ClassificatorItem: { classificadorId: number };
  LogIn: undefined;
  RetrievePassword: undefined;
  Favorites: undefined;
};
