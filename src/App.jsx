import React from 'react';

// RTK와 React Redux 전역 객체 설정
const { configureStore, createSlice, createAsyncThunk } = RTK;
const { Provider, useSelector, useDispatch } = ReactRedux;


// Redux Toolkit (RTK) Slices 및 Thunk 정의


// --- 비동기 Thunk: 사용자 데이터 로드 ---
const fetchUserDataAsync = createAsyncThunk(
  'user/fetchUserData',
  async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { name: "김철수 (RTK Thunk)", role: "Redux 개발자" };
  }
);

// --- Theme Slice ---
const themeSlice = createSlice({
  name: 'theme',
  initialState: { value: 'light' },
  reducers: {
    toggleTheme: (state) => {
      state.value = state.value === 'light' ? 'dark' : 'light';
    },
  },
});
const { toggleTheme } = themeSlice.actions;

// --- User Slice ---
const userSlice = createSlice({
  name: 'user',
  initialState: {
    data: null,
    status: 'initial',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
    .addCase(fetchUserDataAsync.pending, (state) => {
      state.status = 'loading';
      state.data = null;
    })
    .addCase(fetchUserDataAsync.fulfilled, (state, action) => {
      state.status = 'succeeded';
      state.data = action.payload;
    })
    .addCase(fetchUserDataAsync.rejected, (state) => {
      state.status = 'failed';
      state.data = null;
    });
  },
});


// Redux Store 설정 (configureStore)

const store = configureStore({
  reducer: {
    theme: themeSlice.reducer,
    user: userSlice.reducer,
  },
});


// 컴포넌트
// A. Prop Drilling 시뮬레이션
const MiddleComponentDrilling = ({ theme, dispatchToggle }) => {
  return (
    <div className="p-4 border border-red-300 rounded-lg">
    <p className="text-sm font-semibold mb-2 text-red-600">
    [중간 컴포넌트 A] - Prop Drilling 중개자
    </p>
    <EvenDeeperComponentDrilling theme={theme} dispatchToggle={dispatchToggle} />
    </div>
  );
};

const EvenDeeperComponentDrilling = ({ theme, dispatchToggle }) => {
  return (
    <div className="p-4 border border-red-400 rounded-lg mt-4">
    <p className="text-sm font-semibold mb-2 text-red-700">
    [중간 컴포넌트 B] - Prop Drilling 중개자
    </p>
    <ThemedButtonDrilling theme={theme} dispatchToggle={dispatchToggle} />
    </div>
  );
};

const ThemedButtonDrilling = ({ theme, dispatchToggle }) => {
  const isDark = theme === 'dark';
  return (
    <button
    onClick={dispatchToggle}
    className={`w-full py-2 px-4 rounded-md font-bold transition-colors ${
      isDark
      ? 'bg-red-800 text-white hover:bg-red-700 drilling-button-dark'
      : 'bg-red-100 text-red-800 hover:bg-red-200 drilling-button-light'
    }`}
    >
    Prop Drilling: 현재 테마 ({theme})
    </button>
  );
};

// B. RTK Selector 적용 (Prop Drilling 회피)
const MiddleComponentRTK = () => {
  return (
    <div className="p-4 border border-green-300 rounded-lg">
    <p className="text-sm font-semibold mb-2 text-green-600">
    [중간 컴포넌트 A] - RTK Selector 사용
    </p>
    <DeeplyNestedComponentRTK />
    </div>
  );
};

const DeeplyNestedComponentRTK = () => {
  return (
    <div className="p-4 border border-green-400 rounded-lg mt-4">
    <p className="text-sm font-semibold mb-2 text-green-700">
    [중간 컴포넌트 B] - RTK Selector 사용
    </p>
    <ThemedButtonRTK />
    </div>
  );
};

const ThemedButtonRTK = () => {
  const theme = useSelector((state) => state.theme.value);
  const dispatch = useDispatch();
  const isDark = theme === 'dark';

  return (
    <button
    onClick={() => dispatch(toggleTheme())}
    className={`w-full py-2 px-4 rounded-md font-bold transition-colors ${
      isDark
      ? 'bg-green-800 text-white hover:bg-green-700 selector-button-dark'
      : 'bg-green-100 text-green-800 hover:bg-green-200 selector-button-light'
    }`}
    >
    RTK Selector: 현재 테마 ({theme})
    </button>
  );
};

// C. API 데이터 실습 (RTK Thunk 사용)
const UserProfileDisplay = () => {
  const userData = useSelector((state) => state.user.data);
  const status = useSelector((state) => state.user.status);
  const dispatch = useDispatch();

  const isLoading = status === 'loading';

  let content;
  if (isLoading) {
    content = (
      <div className="flex items-center justify-center space-x-2 text-blue-500 py-4">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
      <span>데이터 로딩 중...</span>
      </div>
    );
  } else if (status === 'succeeded' && userData) {
    content = (
      <div className="bg-blue-100 dark:bg-gray-600 p-3 rounded-lg text-blue-800 dark:text-blue-200 user-profile-card">
      <p className="font-semibold text-lg">이름: {userData.name}</p>
      <p className="text-sm">직책: {userData.role}</p>
      <p className="text-xs mt-1 opacity-70">
      *RTK Store에서 관리되는 데이터입니다.
      </p>
      </div>
    );
  } else {
    content = <p className="text-gray-500 dark:text-gray-400 py-4 text-center">API 데이터를 가져와 RTK Store에 저장합니다.</p>;
  }

  return (
    <div className="p-6 rounded-xl border border-blue-400 bg-white dark:bg-gray-800 card transition-colors duration-500">
    <h3 className="text-2xl font-bold mb-4 text-blue-500 border-b pb-2">
    🌍 RTK Thunk를 이용한 비동기 데이터 관리
    </h3>
    {content}
    <button
    onClick={() => dispatch(fetchUserDataAsync())}
    disabled={isLoading}
    className={`mt-4 w-full py-3 rounded-md text-white font-bold transition-colors duration-300 ${
      isLoading
      ? 'bg-gray-500 cursor-not-allowed'
      : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/50 api-button'
    }`}
    >
    {isLoading ? '로딩 중...' : '외부 API 데이터 가져오기'}
    </button>
    </div>
  );
};

// 메인 애플리케이션 컴포넌트
const App = () => {
  const theme = useSelector((state) => state.theme.value);
  const dispatch = useDispatch();

  // Prop Drilling 예시를 위해 Dispatch 함수를 하위로 전달합니다.
  const dispatchToggle = () => dispatch(toggleTheme());

  const appStyle = theme === 'dark'
  ? "bg-gray-900 text-white min-h-screen p-8 transition-colors duration-500"
  : "bg-gray-50 text-gray-900 min-h-screen p-8 transition-colors duration-500";

  return (
    <div className={appStyle}>
    {/* Tailwind CSS 및 Font 설정 */}
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>{`
      body { font-family: 'Inter', sans-serif; }
      .card { box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1); }
      .dark .card { box-shadow: 0 4px 10px rgba(255, 255, 255, 0.05); }
      `}</style>

      <h1 className="text-4xl font-extrabold mb-10 text-center text-gray-800 dark:text-gray-100">
      RTK 기반 상태 관리 실습: Prop Drilling vs. Selector
      </h1>

      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">

      {/* 1. Prop Drilling 예제 */}
      <div className={`card p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <h2 className="text-2xl font-bold mb-4 border-b pb-2 text-red-500">
      Prop Drilling 예제
      </h2>
      <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
      최상위에서 가져온 RTK 상태/디스패치를 중간 컴포넌트를 거쳐 전달합니다.
      </p>
      <MiddleComponentDrilling theme={theme} dispatchToggle={dispatchToggle} />
      </div>

      {/* 2. RTK Selector 예제 */}
      <div className={`card p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <h2 className="text-2xl font-bold mb-4 border-b pb-2 text-green-500">
      RTK Selector 예제
      </h2>
      <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
      최종 컴포넌트가 useSelector로 상태에 바로 접근하여 Prop Drilling을 회피합니다.
      </p>
      <MiddleComponentRTK />
      </div>
      </div>

      {/* 3. API 컴포넌트 실습 */}
      <div className="max-w-3xl mx-auto mt-12">
      <UserProfileDisplay />
      </div>

      <div className="mt-16 text-center text-sm opacity-60 dark:text-gray-400">
      버튼을 클릭하여 Prop Drilling과 RTK Selector의 동작 방식을 비교할 것.
      </div>
      </div>
  );
};

// Provider로 App 컴포넌트를 감싸서 Redux Store를 제공합니다.
export default function ProvidedApp() {
  return (
    <Provider store={store}>
    <App />
    </Provider>
  );
}
