// นำเข้า useEffect และ useState สำหรับจัดการ lifecycle และ state
import { useState } from 'react';
import { FontAwesome6 } from "@expo/vector-icons";
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import React from 'react';
// นำเข้า component พื้นฐานจาก react-native
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Image,
    StyleSheet,
} from 'react-native';

// นำเข้า AsyncStorage สำหรับอ่านข้อมูลโน้ต
import AsyncStorage from '@react-native-async-storage/async-storage';

// นำเข้า SafeAreaView เพื่อไม่ให้ชน status bar
import { SafeAreaView } from 'react-native-safe-area-context';

// กำหนดโครงสร้างข้อมูล Note (เหมือนหน้า Add)
type Note = {
    id: string;
    text: string;
    image?: string;
    createdAt: number;
};

// component หลักของหน้าแสดงโน้ต
export default function Main() {

    // state สำหรับเก็บรายการโน้ตทั้งหมด
    const [notes, setNotes] = useState<Note[]>([]);

    // ฟังก์ชันโหลดโน้ตจาก AsyncStorage
    async function loadNotes() {
        // ดึงข้อมูลจาก key "notes"
        const raw = await AsyncStorage.getItem('notes');
        // ถ้ามีข้อมูล → แปลงเป็น array
        const data = raw ? JSON.parse(raw) : [];

        // เซ็ตค่าให้ state
        setNotes(data);
    }
    // ลบโน้ตทั้งหมด
    async function deleteAllNotes() {
        // ลบ key "notes" ออกไปเลย
        await AsyncStorage.removeItem('notes');

        // เคลียร์ state
        setNotes([]);
    }
    async function deleteNote(id: string) {
        // กรองโน้ตที่ไม่ใช่อันที่ลบ
        const newNotes = notes.filter(note => note.id !== id);

        // เซฟกลับ AsyncStorage
        await AsyncStorage.setItem('notes', JSON.stringify(newNotes));

        // อัปเดต state
        setNotes(newNotes);
    }

    useFocusEffect(
        React.useCallback(() => {
            loadNotes();
        }, [])
    );

    // UI ของหน้า
    return (
        <SafeAreaView style={styles.container} edges={['top']}>

            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <FontAwesome6 name="address-book" size={20} color="#fff" />
                    <Text style={[styles.title, { marginLeft: 8 }]}>
                        My Notes
                    </Text>
                </View>


                <TouchableOpacity
                    style={styles.deleteAllBtn}
                    onPress={deleteAllNotes}
                >
                    <Text style={styles.deleteAllText}>ลบทั้งหมด</Text>
                </TouchableOpacity>
            </View>


            {/* แสดงโน้ตทั้งหมด */}
            <FlatList
                data={notes}                     // ข้อมูลโน้ต
                keyExtractor={(item) => item.id} // ใช้ id เป็น key
                showsVerticalScrollIndicator={false}

                renderItem={({ item }) => (
                    <View style={styles.noteCard}>

                        {/* ข้อความโน้ต */}
                        <Text style={styles.noteText}>
                            {item.text || '(ไม่มีข้อความ)'}
                        </Text>

                        {/* รูปอยู่ใต้ข้อความ */}
                        {item.image && (
                            <Image
                                source={{ uri: item.image }}
                                style={styles.noteImage}
                            />
                        )}

                        <TouchableOpacity
                            style={styles.deleteBtn}
                            onPress={() => deleteNote(item.id)}
                        >
                            <Text style={styles.deleteBtnText}>ลบ</Text>
                        </TouchableOpacity>

                    </View>
                )}

                // ถ้าไม่มีโน้ตเลย
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        ยังไม่มีโน้ต 📭
                    </Text>
                }
            />

            {/* ปุ่มเพิ่มโน้ต */}
            <TouchableOpacity
                style={styles.addBtn}
                onPress={() => router.push('/addNoteScreen')}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text>
                        เพิ่มโน้ต
                    </Text>
                </View>
            </TouchableOpacity>


        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    // container หลัก
    container: {
        flex: 1,
        backgroundColor: '#0e0e11',
        paddingHorizontal: 20,
    },

    // หัวข้อหน้า
    title: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginVertical: 12,
    },

    // การ์ดของโน้ตแต่ละอัน
    noteCard: {
        backgroundColor: '#1f1f26',
        borderRadius: 16,
        padding: 14,
        marginBottom: 14,
    },

    // รูปในโน้ต
    noteImage: {
        width: '100%',
        height: 180,
        borderRadius: 12,
        marginTop: 10,
    },

    // ข้อความโน้ต
    noteText: {
        color: '#fff',
        fontSize: 15,
        lineHeight: 22,
    },

    // ข้อความตอนยังไม่มีโน้ต
    emptyText: {
        color: '#777',
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
    },

    // ปุ่มเพิ่มโน้ต
    addBtn: {
        backgroundColor: '#5a5aff',
        padding: 16,
        borderRadius: 30,
        alignItems: 'center',
        marginVertical: 10,
        marginBottom: 50
    },
    deleteBtn: {
        marginTop: 8,
        backgroundColor: '#ff4d4f',
        paddingVertical: 6,
        borderRadius: 6,
        alignItems: 'center',
    },

    deleteBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 12,
    },
    deleteAllBtn: {
        backgroundColor: '#b00020',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },

    deleteAllText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },

});
