import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert
} from "react-native";
import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';

type Note = {
  _id: string;
  title: string;
};

const API_BASE = "https://app-note-backend-6o3h.onrender.com/api";

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState("POST");
  const [selectedId, setSelectedId] = useState("");
  
  // Login states
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    checkToken();
  }, []);

  useEffect(() => {
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        setUserName(decoded.name || "Utilisateur");
      } catch (e) {
        console.log("Invalid token", e);
      }
      fetchNotes();
    }
  }, [token]);

  const checkToken = async () => {
    try {
      const savedToken = await AsyncStorage.getItem("token");
      if (savedToken) {
        setToken(savedToken);
      }
    } catch (e) {
      console.log("Failed to load token", e);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleLogin = async () => {
    if (!loginName || !loginPassword) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }
    
    setIsLoggingIn(true);
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, {
        name: loginName,
        password: loginPassword
      });
      
      const receivedToken = res.data.token;
      if (receivedToken) {
        await AsyncStorage.setItem("token", receivedToken);
        setToken(receivedToken);
      }
    } catch (error: any) {
      Alert.alert("Erreur", error.response?.data?.message || "Erreur de connexion");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    setToken(null);
    setNotes([]);
  };

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${API_BASE}/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const addNote = async () => {
    if (!title.trim()) return;

    try {
      await axios.post(`${API_BASE}/notes`, 
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      fetchNotes();
    } catch (error) {
      console.log(error);
    }
  };

  const updateNote = async () => {
    if (!title.trim() || !selectedId) return;

    try {
      await axios.put(`${API_BASE}/notes/${selectedId}`, 
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMode("POST");
      setTitle("");
      setSelectedId("");
      fetchNotes();
    } catch (error) {
      console.log(error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await axios.delete(`${API_BASE}/notes/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotes();
    } catch (error) {
      console.log(error);
    }
  };

  if (isCheckingAuth) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  // --- LOGIN SCREEN ---
  if (!token) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.title}>Connexion</Text>
        <View style={styles.loginCard}>
          <TextInput
            placeholder="Nom d'utilisateur"
            value={loginName}
            onChangeText={setLoginName}
            style={styles.loginInput}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Mot de passe"
            value={loginPassword}
            onChangeText={setLoginPassword}
            style={styles.loginInput}
            secureTextEntry
          />
          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={handleLogin}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // --- HOME SCREEN ---
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.userName}>{userName}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Notes App</Text>

      <View style={styles.row}>
        <TextInput
          placeholder={mode === "POST" ? "Ajouter une note..." : "Modifier la note..."}
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={() => mode === "POST" ? addNote() : updateNote()}
        >
          <Text style={styles.buttonText}>{mode === "POST" ? "Ajouter" : "Modifier"}</Text>
        </TouchableOpacity>
      </View>
      
      {mode === "PUT" && (
        <TouchableOpacity 
          style={styles.cancelButton} 
          onPress={() => {
            setMode("POST");
            setTitle("");
            setSelectedId("");
          }}
        >
          <Text style={styles.cancelText}>Annuler la modification</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={notes}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={[styles.note, selectedId === item._id && styles.editingNote]}>
            <Text style={styles.noteTitle}>{item.title}</Text>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => {
                setMode("PUT");
                setTitle(item.title);
                setSelectedId(item._id);
              }}>
                <Text style={styles.editText}>Editer</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteNote(item._id)}>
                <Text style={styles.deleteText}>X</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    marginTop: 50,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  avatarText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#fee2e2",
    borderRadius: 8,
  },
  logoutText: {
    color: "#ef4444",
    fontWeight: "500",
  },
  loginCard: {
    width: "100%",
    maxWidth: 350,
    backgroundColor: "#f9f9f9",
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  loginInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    backgroundColor: "white",
  },
  loginButton: {
    backgroundColor: "#3b82f6",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  loginButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
  },
  button: {
    backgroundColor: "black",
    paddingHorizontal: 20,
    justifyContent: "center",
    borderRadius: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  note: {
    backgroundColor: "#f3f3f3",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteTitle: {
    flex: 1,
    fontSize: 16,
  },
  actions: {
    flexDirection: "row",
    gap: 15,
  },
  editText: {
    color: "#3b82f6",
    fontWeight: "600",
  },
  deleteText: {
    color: "#ef4444",
    fontWeight: "bold",
  },
  editingNote: {
    borderColor: "#3b82f6",
    borderWidth: 1,
  },
  cancelButton: {
    alignItems: "center",
    marginBottom: 15,
  },
  cancelText: {
    color: "#6b7280",
    textDecorationLine: "underline",
  }
});