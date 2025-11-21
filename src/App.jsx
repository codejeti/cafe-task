import React, { useState, useContext, createContext } from 'react';
import { useMemo } from 'react';


// 이 Context는 theme, userData, 그리고 상태 변경 함수들을 포함합니다.
const AppContext = createContext(null);


// Context의 null 체크와 타입을 명확히 하는 커스텀 훅
const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext는 AppProvider 내에서 사용되어야 합니다.');
  }
  return context;
};



// A. Prop Drilling 시뮬레이션 컴포넌트 (변경 없음)

const MiddleComponentDrilling = ({ theme, toggleTheme }) => {
  return (
    <div className="p-4 border border-red-300 rounded-lg">
    <p className="text-sm font-semibold mb-2 text-red-600">
    [중간 컴포넌트 A] - Prop Drilling 중개자
    </p>
    <EvenDeeperComponentDrilling theme={theme} toggleTheme={toggleTheme} />
    </div>
  );
};

const EvenDeeperComponentDrilling = ({ theme, toggleTheme }) => {
  return (
    <div className="p-4 border border-red-400 rounded-lg mt-4">
    <p className="text-sm font-semibold mb-2 text-red-700">
    [중간 컴포넌트 B] - 또 다른 Prop Drilling 중개자
    </p>
    <ThemedButtonDrilling theme={theme} toggleTheme={toggleTheme} />
    </div>
  );
};

const ThemedButtonDrilling = ({ theme, toggleTheme }) => {
  const isDark = theme === 'dark';
  return (
    <button
    onClick={toggleTheme}
    className={`w-full py-2 px-4 rounded-md font-bold transition-colors ${
      isDark
      ? 'bg-red-800 text-white hover:bg-red-700'
      : 'bg-red-100 text-red-800 hover:bg-red-200'
    }`}
    >
    Prop Drilling: 현재 테마 ({theme})
    </button>
  );
};



// B. Context API 적용 컴포넌트 (변경 없음)
const MiddleComponentContext = () => {
  return (
    <div className="p-4 border border-green-300 rounded-lg">
    <p className="text-sm font-semibold mb-2 text-green-600">
    [중간 컴포넌트 A] - Context 사용 (중개자 역할 없음)
    </p>
    <DeeplyNestedComponentContext />
    </div>
  );
};

const DeeplyNestedComponentContext = () => {
  return (
    <div className="p-4 border border-green-400 rounded-lg mt-4">
    <p className="text-sm font-semibold mb-2 text-green-700">
    [중간 컴포넌트 B] - Context 사용 (중개자 역할 없음)
    </p>
    <ThemedButtonContext />
    </div>
  );
};

const ThemedButtonContext = () => {
  // useAppContext 훅을 사용해 중간 컴포넌트들을 건너뛰고 바로 데이터에 접근합니다.
  const { theme, toggleTheme } = useAppContext();
  const isDark = theme === 'dark';

  return (
    <button
    onClick={toggleTheme}
    className={`w-full py-2 px-4 rounded-md font-bold transition-colors ${
      isDark
      ? 'bg-green-800 text-white hover:bg-green-700'
      : 'bg-green-100 text-green-800 hover:bg-green-200'
    }`}
    >
    Context API: 현재 테마 ({theme})
    </button>
  );
};

// C. API 데이터 실습 컴포넌트 (신규 추가)

const UserProfileDisplay = () => {
  // Context에서 API 데이터와 호출 함수를 가져옵니다.
  const { userData, fetchUserData } = useAppContext();

  // 로딩 상태 확인
  const isLoading = userData === 'loading';

  let content;
  if (isLoading) {
    content = (
      <div className="flex items-center justify-center space-x-2 text-blue-500 py-4">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
      <span>데이터 로딩 중...</span>
      </div>
    );
  } else if (typeof userData === 'object' && userData !== null && userData !== 'initial') {
    content = (
      <div className="bg-blue-100 dark:bg-gray-600 p-3 rounded-lg text-blue-800 dark:text-blue-200">
      <p className="font-semibold text-lg">이름: {userData.name}</p>
      <p className="text-sm">직책: {userData.role}</p>
      <p className="text-xs mt-1 opacity-70">
      *이 데이터는 Context API를 통해 앱 전체에 공유됩니다.
      </p>
      </div>
    );
  } else {
    content = <p className="text-gray-500 dark:text-gray-400 py-4 text-center">API 데이터를 가져와 전역 상태에 저장합니다.</p>;
  }

  return (
    <div className="p-6 rounded-xl border border-blue-400 bg-white dark:bg-gray-800 card transition-colors duration-500">
    <h3 className="text-2xl font-bold mb-4 text-blue-500 border-b pb-2">
    🌍 API 데이터 Context 실습
    </h3>
    {content}
    <button
    onClick={fetchUserData}
    disabled={isLoading}
    className={`mt-4 w-full py-3 rounded-md text-white font-bold transition-colors duration-300 ${
      isLoading
      ? 'bg-gray-500 cursor-not-allowed'
      : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/50'
    }`}
    >
    {isLoading ? '로딩 중...' : '외부 API 데이터 가져오기'}
    </button>
    </div>
  );
};

// 4. 메인 애플리케이션 컴포넌트
const App = () => {
  const [theme, setTheme] = useState('light'); // 1. 테마 상태
  const [userData, setUserData] = useState('initial'); // 2. API 데이터 상태 ('initial'로 초기화)

  // 상태 변경 함수 (Theme)
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // API 호출 시뮬레이션 함수 (User Data)
  const fetchUserData = () => {
    if (userData === 'loading') return;
    setUserData('loading'); // 로딩 시작

    // 실제 API 호출 대신 setTimeout으로 1.5초 지연 시뮬레이션
    setTimeout(() => {
      const fetchedData = {
        name: "김철수 (Context API)",
               role: "프론트엔드 개발자"
      };
      setUserData(fetchedData); // 로딩 완료 및 데이터 저장 (전역 상태에 반영)
    }, 1500);
  };

  // Context Provider에 전달할 모든 전역 상태와 함수
  const contextValue = useMemo(() => ({ theme, toggleTheme, userData, fetchUserData }), [theme, userData]);

  // 전체 앱의 배경색을 변경하여 전역 상태가 실제로 작동함을 시각적으로 보여줍니다.
  const appStyle = theme === 'dark'
  ? "bg-gray-900 text-white min-h-screen p-8 transition-colors duration-500"
  : "bg-gray-50 text-gray-900 min-h-screen p-8 transition-colors duration-500";


  return (
    <div className={appStyle}>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>{`
      body { font-family: 'Inter', sans-serif; }
      .card { box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1); }
      .dark .card { box-shadow: 0 4px 10px rgba(255, 255, 255, 0.05); }
      `}</style>

      <h1 className="text-4xl font-extrabold mb-10 text-center text-gray-800 dark:text-gray-100">
      React 상태 관리 실습: Prop Drilling vs. Context API
      </h1>

      {/* AppContext.Provider를 통해 모든 하위 컴포넌트에 전역 상태를 제공합니다. */}
      <AppContext.Provider value={contextValue}>

      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">

      {/* 1. Prop Drilling 예제 (테마 상태) */}
      <div className={`card p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <h2 className="text-2xl font-bold mb-4 border-b pb-2 text-red-500">
      Prop Drilling 예제 (나쁜 설계)
      </h2>
      <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
      **문제:** 최상위 `theme`와 `toggleTheme`을 중간 컴포넌트 2개를 거쳐 강제로 전달합니다.
      </p>
      <MiddleComponentDrilling theme={theme} toggleTheme={toggleTheme} />
      </div>

      {/* 2. Context API 예제 (테마 상태) */}
      <div className={`card p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <h2 className="text-2xl font-bold mb-4 border-b pb-2 text-green-500">
      Context API 예제 (좋은 설계)
      </h2>
      <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
      **해결:** 중간 컴포넌트들은 Prop을 받지 않고, 최종 컴포넌트만 `useAppContext`로 상태에 바로 접근합니다.
      </p>
      <MiddleComponentContext />
      </div>
      </div>

      {/* 3. API 실습 컴포넌트 (전역 상태에 API 결과 저장) */}
      <div className="max-w-3xl mx-auto mt-12">
      <UserProfileDisplay />
      </div>

      </AppContext.Provider>

      <div className="mt-16 text-center text-sm opacity-60 dark:text-gray-400">
      버튼을 클릭하여 Prop Drilling과 Context API의 동작 방식(테마 변경) 및 API 데이터 관리 방식(사용자 정보 로딩)을 비교해 보세요.
      </div>
      </div>
  );
};

export default App;
