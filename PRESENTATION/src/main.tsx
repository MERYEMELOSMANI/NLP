import {createRoot} from 'react-dom/client';
import App from './App';
import Edition from './Edition';
import './index.css';
const detail = new URLSearchParams(location.search).get('detail') === '1';
createRoot(document.getElementById('root')!).render(detail ? <App/> : <Edition/>);
