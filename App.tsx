import { StatusBar } from 'expo-status-bar'
import { StyleSheet, Text, View } from 'react-native'
import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import TaskInput from './components/TaskInput'
import TaskList from './components/TaskList'
import type { Task } from './types'

const STORAGE_KEY = 'TODO_LIST_ITEMS'

export default function App() {
  const [newTask, setNewTask] = useState<string>('')
  const [tasks, setTasks] = useState<Task[]>([])

  // Lataa tehtävät
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY)
        if (json) {
          const savedTasks: Task[] = JSON.parse(json)

          // Varmistetaan että completed-ominaisuus on olemassa
          const normalized: Task[] = savedTasks.map((task) => ({
            ...task,
            completed:
              typeof task.completed === 'boolean' ? task.completed : false,
          }))

          setTasks(normalized)
        }
      } catch (error) {
        console.log('Error loading tasks', error)
      }
    }
    loadTasks()
  }, [])

  const saveTasks = async (updatedTasks: Task[]) => {
    try {
      const json = JSON.stringify(updatedTasks)
      await AsyncStorage.setItem(STORAGE_KEY, json)
    } catch (error) {
      console.log('Error saving tasks', error)
    }
  }

  const addTask = async () => {
    if (!newTask.trim()) return

    const newItem: Task = {
      id: Date.now(),
      text: newTask.trim(),
      completed: false,
    }

    const updated = [newItem, ...tasks]
    setTasks(updated)
    setNewTask('')
    await saveTasks(updated)
  }

  const toggleTask = async (id: number) => {
    const updated = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    )
    setTasks(updated)
    await saveTasks(updated)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Todo list</Text>

      <TaskInput
        value={newTask}
        onChangeText={setNewTask}
        onSubmit={addTask}
      />

      <TaskList tasks={tasks} onToggleTask={toggleTask} />

      <StatusBar style="auto" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 32,
    paddingHorizontal: 16,
  },
  header: {
    fontSize: 24,
    marginBottom: 16,
  },
})