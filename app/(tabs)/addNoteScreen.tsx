// นำเข้า AsyncStorage สำหรับเก็บข้อมูลแบบ local (key-value)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome6 } from "@expo/vector-icons";
// นำเข้า ImagePicker จาก Expo สำหรับเลือกรูปจากเครื่อง
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';


// นำเข้า useState สำหรับจัดการ state
import { useState } from 'react';

// นำเข้า component พื้นฐานจาก react-native
import {
  View,              // กล่อง layout
  Text,              // แสดงข้อความ
  TextInput,         // ช่องกรอกข้อความ
  TouchableOpacity,  // ปุ่มกด
  Image,             // แสดงรูปภาพ
  StyleSheet,        // จัดการ style
} from 'react-native';

// กำหนดชนิดข้อมูลของ Note แต่ละอัน (TypeScript)
type Note = {
  id: string;        // id ของโน้ต
  text: string;      // ข้อความโน้ต
  image?: string;    // รูป (optional)
  createdAt: number; // เวลา creation (timestamp)
};

// นำเข้า SafeAreaView เพื่อไม่ให้ UI ชนรอยบาก / status bar
import { SafeAreaView } from 'react-native-safe-area-context';

// component หลักของหน้าสร้างโน้ต
export default function AddNoteScreen({ navigation }: any) {

  // state สำหรับเก็บข้อความโน้ต
  const [text, setText] = useState('');

  // state สำหรับเก็บ uri ของรูป (หรือ null ถ้ายังไม่มี)
  const [image, setImage] = useState<string | null>(null);

  // ฟังก์ชันเลือกรูปจากเครื่อง
  async function pickImage() {

    // เปิดคลังรูป
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // เลือกเฉพาะรูป
      quality: 0.8,                                   // ลดคุณภาพนิดหน่อย
    });

    // ถ้าผู้ใช้ไม่ได้กดยกเลิก
    if (!result.canceled) {
      // เก็บ uri ของรูปที่เลือก
      setImage(result.assets[0].uri);
    }
  }
  function isDuplicateNote(
    notes: Note[],
    text: string,
    image: string | null
  ): boolean {
    return notes.some(note =>
      note.text.trim() === text.trim() &&
      (note.image ?? null) === image
    );
  }

  {
    image && (
      <>
        <Image
          source={{ uri: image }}
          style={styles.image}
        />

        <TouchableOpacity
          style={styles.removeImageBtn}
          onPress={() => setImage(null)}
        >
          <Text style={styles.removeImageText}>ลบรูป</Text>
        </TouchableOpacity>
      </>
    )
  }


  async function saveNote() {
    // สร้าง object โน้ตใหม่
    const newNote = {
      id: Date.now().toString(), // ใช้เวลาเป็น id
      text,                      // ข้อความ
      image,                     // รูป (ถ้ามี)
      createdAt: Date.now(),     // เวลาสร้าง
    };
    // ดึงโน้ตเก่าจาก AsyncStorage
    const raw = await AsyncStorage.getItem('notes');
    // แปลง JSON เป็น array (ถ้าไม่มีให้เป็น array ว่าง)
    const notes = raw ? JSON.parse(raw) : [];

    if (isDuplicateNote(notes, text, image)) {
      alert('โน้ตนี้มีอยู่แล้ว');
      return;
    }

    // เอาโน้ตใหม่แทรกไว้ด้านบน
    const newNotes = [newNote, ...notes];
    // บันทึกกลับเข้า AsyncStorage
    await AsyncStorage.setItem('notes', JSON.stringify(newNotes));

    // กลับไปหน้าก่อนหน้า
    // router.back();

  }

  // ส่วน UI ที่แสดงบนหน้าจอ
  return (
    <SafeAreaView
      style={styles.container}   // ใช้ style container
      edges={['top']}            // สนใจเฉพาะ safe area ด้านบน
    >

      {/* หัวข้อหน้า */}
      <View style={styles.titleRow}>
        <FontAwesome6 name="pen-to-square" size={20} color="#fff" />
        <Text style={styles.titleText}> New Note</Text>
      </View>

      {/* ช่องกรอกข้อความโน้ต */}
      <TextInput
        placeholder="เขียนโน้ต..."      // ข้อความแนะนำ
        placeholderTextColor="#777"      // สี placeholder
        value={text}                     // ค่า state
        onChangeText={setText}           // อัปเดต state
        multiline                        // พิมพ์หลายบรรทัด
        style={styles.input}             // style กล่อง
      />

      {/* ถ้ามีรูป → แสดงรูป */}
      {image && (
        <Image
          source={{ uri: image }}        // ใช้ uri ของรูป
          style={styles.image}           // style รูป
        />
      )}

      {/* ปุ่มเลือกรูป */}
      <TouchableOpacity
        style={styles.imageBtn}
        onPress={pickImage}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <FontAwesome6 name="image" size={18} color="#fff" />
          <Text style={[styles.btnText, { marginLeft: 8 }]}>
            เพิ่มรูป
          </Text>
        </View>
      </TouchableOpacity>


      {/* ปุ่มบันทึกโน้ต */}
      <TouchableOpacity
        style={styles.saveBtn}           // style ปุ่ม
        onPress={saveNote}
      >
        <Text style={styles.btnText}>บันทึก</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.historyBtn}
        onPress={() => router.replace('/')}
      >
        <Text style={styles.btnText}>History</Text>
      </TouchableOpacity>

    </SafeAreaView>
  );
}

// รวม style ทั้งหมดไว้ที่เดียว
const styles = StyleSheet.create({

  // container หลักของหน้า
  container: {
    flex: 1,                             // ให้เต็มหน้าจอ
    backgroundColor: '#0e0e11',          // สีพื้นหลังโทน dark
    paddingHorizontal: 20,               // เว้นซ้ายขวา
    paddingTop: 10,                      // เว้นจากด้านบน
  },

  // style หัวข้อ
  title: {
    color: '#fff',                       // สีตัวอักษร
    fontSize: 20,                        // ขนาดตัวอักษร
    fontWeight: 'bold',                  // ตัวหนา
    marginBottom: 12,                    // เว้นด้านล่าง
  },

  // style ช่องพิมพ์โน้ต
  input: {
    backgroundColor: '#1f1f26',          // สีพื้นหลังช่อง
    color: '#fff',                       // สีตัวอักษร
    borderRadius: 15,                    // มุมโค้ง
    padding: 15,                         // padding ด้านใน
    minHeight: 150,                      // ความสูงขั้นต่ำ
    textAlignVertical: 'top',            // เริ่มพิมพ์จากด้านบน
    fontSize: 16,                        // ขนาดตัวอักษร
    marginBottom: 20,                    // เว้นด้านล่าง
  },

  // style รูป
  image: {
    width: '100%',                       // กว้างเต็ม
    height: 200,                         // สูง 200
    borderRadius: 12,                    // มุมโค้ง
    marginBottom: 12,                    // เว้นด้านล่าง
  },

  // ปุ่มเลือกรูป
  imageBtn: {
    backgroundColor: '#2a2a2a',          // สีพื้นหลัง
    padding: 14,                         // padding
    borderRadius: 12,                    // มุมโค้ง
    alignItems: 'center',                // จัดกลางแนวนอน
    marginBottom: 10,                    // เว้นด้านล่าง
  },

  // ปุ่มบันทึก
  saveBtn: {
    backgroundColor: '#5a5aff',          // สีม่วงน้ำเงิน
    padding: 14,                         // padding
    borderRadius: 12,                    // มุมโค้ง
    alignItems: 'center',                // จัดกลาง
  },

  // ตัวอักษรบนปุ่ม
  btnText: {
    color: '#fff',                       // สีขาว
    fontWeight: 'bold',                  // ตัวหนา
  },
  historyBtn: {
    backgroundColor: '#3a3a3a',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  removeImageBtn: {
    backgroundColor: '#ff4d4f',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },

  removeImageText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  titleText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },

});