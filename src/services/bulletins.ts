import axios from "axios";
import { BASE_API_BULLETINS_NOT_LOGGED } from "../constants/api";

export const fetchBulletins = (page: number, type: number[]) => {
  return axios.post(
    BASE_API_BULLETINS_NOT_LOGGED,
    {
      numero: null,
      boletim_tipo_id: type,
      data: null,
      limite: 5,
      pagina: page,
    },
    { timeout: 15000 }
  );
};
