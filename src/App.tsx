import { NotesProvider } from './context/NotesContext';
import Board from './components/Board';
import './App.css';

export default function App() {
  return (
    <NotesProvider>
      <Board />
    </NotesProvider>
  );
}