import React from 'react';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { useSelector, useDispatch, Provider } from 'react-redux';

// --- SASS Styles (Simulated) ---
const scssStyles = `
$primary: #4f46e5;
$bg: #f3f4f6;

.kiosk-wrap {
  min-height: 100vh;
  background-color: $bg;
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.menu-item {
  background: white;
  padding: 1.5rem;
  border-radius: 1rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 15px rgba(0,0,0,0.1);
    border: 1px solid $primary;
  }
}

.pay-btn {
  width: 100%;
  padding: 1rem;
  border-radius: 0.5rem;
  background-color: $primary;
  color: white;
  font-weight: bold;

  &:hover:not(:disabled) {
    background-color: darken($primary, 10%);
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
}
`;

// --- Redux Slice ---
const kioskSlice = createSlice({
  name: 'kiosk',
  initialState: {
    menu: [
      { id: 1, name: '아메리카노', price: 4000 },
      { id: 2, name: '카페 라떼', price: 4500 },
      { id: 3, name: '레몬 에이드', price: 5000 },
      { id: 4, name: '치즈 케이크', price: 6500 },
    ],
    cart: [],
    status: 'idle', // idle | loading | success
  },
  reducers: {
    addToCart: (state, action) => {
      const item = state.cart.find(i => i.id === action.payload.id);
      if (item) item.quantity++;
      else state.cart.push({ ...action.payload, quantity: 1 });
    },
    removeFromCart: (state, action) => {
      state.cart = state.cart.filter(i => i.id !== action.payload.id);
    },
    setStatus: (state, action) => {
      state.status = action.payload;
      if (action.payload === 'success') state.cart = [];
    },
    reset: (state) => {
      state.status = 'idle';
    }
  }
});

const { addToCart, removeFromCart, setStatus, reset } = kioskSlice.actions;

// --- Redux Store ---
const store = configureStore({
  reducer: { kiosk: kioskSlice.reducer }
});

// --- Components ---
const Menu = () => {
  const menu = useSelector(s => s.kiosk.menu);
  const dispatch = useDispatch();

  return (
    <div className="col-span-2 grid grid-cols-2 gap-4">
    {menu.map(item => (
      <div key={item.id} className="menu-item" onClick={() => dispatch(addToCart(item))}>
      <div className="flex justify-between items-center mb-2">
      <h4 className="font-bold text-lg">{item.name}</h4>
      <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded">Best</span>
      </div>
      <p className="text-gray-600 font-bold">{item.price.toLocaleString()}원</p>
      </div>
    ))}
    </div>
  );
};

const Cart = () => {
  const { cart, status } = useSelector(s => s.kiosk);
  const dispatch = useDispatch();
  const total = cart.reduce((acc, cur) => acc + cur.price * cur.quantity, 0);

  const handlePay = () => {
    dispatch(setStatus('loading'));
    setTimeout(() => dispatch(setStatus('success')), 1500);
  };

  if (status === 'success') {
    return (
      <div className="bg-white p-8 rounded-xl shadow text-center h-fit">
      <h2 className="text-2xl font-bold text-green-500 mb-4">결제 완료!</h2>
      <button onClick={() => dispatch(reset())} className="pay-btn">처음으로</button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow h-fit flex flex-col">
    <h2 className="text-xl font-bold mb-4 border-b pb-2">Order List</h2>
    <div className="flex-1 overflow-y-auto min-h-[200px] mb-4 space-y-3">
    {cart.length === 0 && <p className="text-center text-gray-400 py-8">장바구니가 비었습니다.</p>}
    {cart.map(item => (
      <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded">
      <div>
      <p className="font-bold">{item.name}</p>
      <p className="text-sm text-gray-500">{item.price}원 x {item.quantity}</p>
      </div>
      <button onClick={() => dispatch(removeFromCart(item))} className="text-red-500 text-sm font-bold">삭제</button>
      </div>
    ))}
    </div>
    <div className="pt-4 border-t">
    <div className="flex justify-between text-lg font-bold mb-4">
    <span>Total</span>
    <span className="text-indigo-600">{total.toLocaleString()}원</span>
    </div>
    <button
    className="pay-btn"
    onClick={handlePay}
    disabled={cart.length === 0 || status === 'loading'}
    >
    {status === 'loading' ? '처리중...' : '결제하기'}
    </button>
    </div>
    </div>
  );
};

// --- Main App ---
export default function App() {
  return (
    <Provider store={store}>
    <style>{scssStyles}</style>
    <script src="https://cdn.tailwindcss.com"></script>
    <div className="kiosk-wrap">
    <header className="text-center mb-8">
    <h1 className="text-3xl font-black text-indigo-900">⚡ Simple Kiosk</h1>
    </header>
    <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
    <Menu />
    <Cart />
    </main>
    </div>
    </Provider>
  );
}
