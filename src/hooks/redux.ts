import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '@/store'

// Custom typed selector hook type (since TypedUseSelectorHook not available)
type AppSelectorHook = <TSelected>(
  selector: (state: RootState) => TSelected,
  equalityFn?: (left: TSelected, right: TSelected) => boolean
) => TSelected

export const useAppDispatch: () => AppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: AppSelectorHook = useSelector