import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import axios from "axios";

type Note = {
  _id: string;
  title: string;
};

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");

  const API_URL =
    "https://app-note-backend-6o3h.onrender.com/api/notes";

  const fetchNotes = async () => {
    try {
      const res = await axios.get(API_URL);
      setNotes(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const addNote = async () => {
    if (!title.trim()) return;

    await axios.post(API_URL, {
      title,
    });

    setTitle("");
    fetchNotes();
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Notes App
      </Text>

      <View style={styles.row}>
        <TextInput
          placeholder="Add note..."
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={addNote}
        >
          <Text style={styles.buttonText}>
            Add
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.note}>
            <Text>{item.title}</Text>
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
  },
  note: {
    backgroundColor: "#f3f3f3",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
});