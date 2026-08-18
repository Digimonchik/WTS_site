import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { TestsArray } from "../../Arrays/TestsArray";
import { TestsService } from "../../services/TestsService";

type TestItem = (typeof TestsArray)[number];
type Question = TestItem["testQuestions"][number];

type TestUser = {
  firstName?: string;
  lastName?: string;
  [key: string]: unknown;
};

type TestsState = {
  user: TestUser;
  header: string;
  testObj: Partial<TestItem>;
  testArray: Question[];
  certificateStatus: "idle" | "loading" | "succeeded" | "failed";
  certificateError: string | null;
};

const initialState: TestsState = {
  user: {},
  header: "",
  testObj: {},
  testArray: [],
  certificateStatus: "idle",
  certificateError: null,
};

export const createCertificate = createAsyncThunk<
  void,
  string | number,
  { state: { tests: TestsState }; rejectValue: string }
>("tests/createCertificate", async (userId, { getState, rejectWithValue }) => {
  const { user, header } = getState().tests;
  const testdata = {
    bearer: `${user.lastName} ${user.firstName}`,
    testName: header,
  };

  try {
    await TestsService.createSertificate(userId, testdata);
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося створити сертифікат";
    return rejectWithValue(message);
  }
});

const testsSlice = createSlice({
  name: "tests",
  initialState,
  reducers: {
    setTestUser(state, action: PayloadAction<TestUser>) {
      state.user = action.payload;
    },

    selectTest(state, action: PayloadAction<string | number>) {
      const test = TestsArray[Number(action.payload) - 1];

      if (!test) return;

      state.header = test.testName;
      state.testObj = test;
      state.testArray = test.testQuestions;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createCertificate.pending, (state) => {
        state.certificateStatus = "loading";
        state.certificateError = null;
      })
      .addCase(createCertificate.fulfilled, (state) => {
        state.certificateStatus = "succeeded";
      })
      .addCase(createCertificate.rejected, (state, action) => {
        state.certificateStatus = "failed";
        state.certificateError =
          action.payload ?? "Не вдалося створити сертифікат";
      });
  },
});

export const { setTestUser, selectTest } = testsSlice.actions;
export default testsSlice.reducer;
