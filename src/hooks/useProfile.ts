import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import queryClient from "../queryClient";

export const useProfile = () => {
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      return api.get("/api/auth/user");
    },
  });

  // Función para refrescar el perfil manualmente
  const refreshProfile = async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile"] });
  };

  return { ...query, refreshProfile };
};
