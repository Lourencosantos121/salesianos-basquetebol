export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      athletes: {
        Row: {
          alergias: string | null
          altura_cm: number | null
          ativo: boolean
          contacto_atleta: string | null
          created_at: string
          data_entrada: string | null
          data_nascimento: string | null
          email: string | null
          encarregado_contacto: string | null
          encarregado_nome: string | null
          estado_medico: string | null
          foto_url: string | null
          id: string
          lesoes_atuais: string | null
          mao_dominante: Database["public"]["Enums"]["dominant_hand"] | null
          nome_completo: string
          numero_atleta: number | null
          observacoes: string | null
          peso_kg: number | null
          posicao: string | null
          team_id: string | null
          updated_at: string
        }
        Insert: {
          alergias?: string | null
          altura_cm?: number | null
          ativo?: boolean
          contacto_atleta?: string | null
          created_at?: string
          data_entrada?: string | null
          data_nascimento?: string | null
          email?: string | null
          encarregado_contacto?: string | null
          encarregado_nome?: string | null
          estado_medico?: string | null
          foto_url?: string | null
          id?: string
          lesoes_atuais?: string | null
          mao_dominante?: Database["public"]["Enums"]["dominant_hand"] | null
          nome_completo: string
          numero_atleta?: number | null
          observacoes?: string | null
          peso_kg?: number | null
          posicao?: string | null
          team_id?: string | null
          updated_at?: string
        }
        Update: {
          alergias?: string | null
          altura_cm?: number | null
          ativo?: boolean
          contacto_atleta?: string | null
          created_at?: string
          data_entrada?: string | null
          data_nascimento?: string | null
          email?: string | null
          encarregado_contacto?: string | null
          encarregado_nome?: string | null
          estado_medico?: string | null
          foto_url?: string | null
          id?: string
          lesoes_atuais?: string | null
          mao_dominante?: Database["public"]["Enums"]["dominant_hand"] | null
          nome_completo?: string
          numero_atleta?: number | null
          observacoes?: string | null
          peso_kg?: number | null
          posicao?: string | null
          team_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "athletes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          athlete_id: string
          created_at: string
          created_by: string | null
          game_id: string | null
          id: string
          observacoes: string | null
          status: Database["public"]["Enums"]["attendance_status"]
          team_id: string
          training_session_id: string | null
        }
        Insert: {
          athlete_id: string
          created_at?: string
          created_by?: string | null
          game_id?: string | null
          id?: string
          observacoes?: string | null
          status: Database["public"]["Enums"]["attendance_status"]
          team_id: string
          training_session_id?: string | null
        }
        Update: {
          athlete_id?: string
          created_at?: string
          created_by?: string | null
          game_id?: string | null
          id?: string
          observacoes?: string | null
          status?: Database["public"]["Enums"]["attendance_status"]
          team_id?: string
          training_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "athletes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_training_session_id_fkey"
            columns: ["training_session_id"]
            isOneToOne: false
            referencedRelation: "training_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          athlete_id: string | null
          created_at: string
          created_by: string | null
          id: string
          nome: string
          team_id: string | null
          tipo: string | null
          url: string
        }
        Insert: {
          athlete_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          team_id?: string | null
          tipo?: string | null
          url: string
        }
        Update: {
          athlete_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          team_id?: string | null
          tipo?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "athletes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          created_by: string | null
          descricao: string | null
          ends_at: string | null
          id: string
          local: string | null
          responsavel: string | null
          starts_at: string
          team_id: string | null
          tipo: Database["public"]["Enums"]["event_type"]
          titulo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          ends_at?: string | null
          id?: string
          local?: string | null
          responsavel?: string | null
          starts_at: string
          team_id?: string | null
          tipo: Database["public"]["Enums"]["event_type"]
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          ends_at?: string | null
          id?: string
          local?: string | null
          responsavel?: string | null
          starts_at?: string
          team_id?: string | null
          tipo?: Database["public"]["Enums"]["event_type"]
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      game_convocations: {
        Row: {
          athlete_id: string
          game_id: string
          id: string
        }
        Insert: {
          athlete_id: string
          game_id: string
          id?: string
        }
        Update: {
          athlete_id?: string
          game_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_convocations_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "athletes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_convocations_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          adversario: string
          casa_fora: string | null
          competicao: string | null
          created_at: string
          created_by: string | null
          data: string
          event_id: string | null
          id: string
          local: string | null
          observacoes: string | null
          resultado_casa: number | null
          resultado_fora: number | null
          team_id: string
          updated_at: string
        }
        Insert: {
          adversario: string
          casa_fora?: string | null
          competicao?: string | null
          created_at?: string
          created_by?: string | null
          data: string
          event_id?: string | null
          id?: string
          local?: string | null
          observacoes?: string | null
          resultado_casa?: number | null
          resultado_fora?: number | null
          team_id: string
          updated_at?: string
        }
        Update: {
          adversario?: string
          casa_fora?: string | null
          competicao?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          event_id?: string | null
          id?: string
          local?: string | null
          observacoes?: string | null
          resultado_casa?: number | null
          resultado_fora?: number | null
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "games_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "games_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      injuries: {
        Row: {
          athlete_id: string
          created_at: string
          data_fim: string | null
          data_inicio: string
          descricao: string
          id: string
          observacoes: string | null
          restricoes: string | null
          tempo_paragem_dias: number | null
          updated_at: string
        }
        Insert: {
          athlete_id: string
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          descricao: string
          id?: string
          observacoes?: string | null
          restricoes?: string | null
          tempo_paragem_dias?: number | null
          updated_at?: string
        }
        Update: {
          athlete_id?: string
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          descricao?: string
          id?: string
          observacoes?: string | null
          restricoes?: string | null
          tempo_paragem_dias?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "injuries_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "athletes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id: string
          nome?: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      team_coaches: {
        Row: {
          created_at: string
          id: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_coaches_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          descricao: string | null
          epoca: string
          escalao: string
          id: string
          nome: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          epoca?: string
          escalao: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          epoca?: string
          escalao?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      technical_plans: {
        Row: {
          condicao_fisica: string | null
          conteudos_taticos: string | null
          conteudos_tecnicos: string | null
          created_at: string
          created_by: string | null
          data_fim: string | null
          data_inicio: string | null
          id: string
          objetivos: string | null
          observacoes: string | null
          periodo: string
          team_id: string
          updated_at: string
        }
        Insert: {
          condicao_fisica?: string | null
          conteudos_taticos?: string | null
          conteudos_tecnicos?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          id?: string
          objetivos?: string | null
          observacoes?: string | null
          periodo: string
          team_id: string
          updated_at?: string
        }
        Update: {
          condicao_fisica?: string | null
          conteudos_taticos?: string | null
          conteudos_tecnicos?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          id?: string
          objetivos?: string | null
          observacoes?: string | null
          periodo?: string
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technical_plans_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      training_sessions: {
        Row: {
          created_at: string
          created_by: string | null
          data: string
          event_id: string | null
          id: string
          local: string | null
          objetivos: string | null
          observacoes: string | null
          team_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data: string
          event_id?: string | null
          id?: string
          local?: string | null
          objetivos?: string | null
          observacoes?: string | null
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: string
          event_id?: string | null
          id?: string
          local?: string | null
          objetivos?: string | null
          observacoes?: string | null
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_sessions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_team: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      claim_first_admin: { Args: never; Returns: boolean }
      claim_first_coordenador: { Args: never; Returns: boolean }
      has_any_role: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_team_coach: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "coordenador"
        | "treinador"
        | "diretor_tecnico"
        | "administrador"
      attendance_status:
        | "presente"
        | "justificada"
        | "injustificada"
        | "lesionado"
      dominant_hand: "direita" | "esquerda" | "ambidestro"
      event_type: "treino" | "jogo" | "torneio" | "reuniao" | "atividade"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "coordenador",
        "treinador",
        "diretor_tecnico",
        "administrador",
      ],
      attendance_status: [
        "presente",
        "justificada",
        "injustificada",
        "lesionado",
      ],
      dominant_hand: ["direita", "esquerda", "ambidestro"],
      event_type: ["treino", "jogo", "torneio", "reuniao", "atividade"],
    },
  },
} as const
