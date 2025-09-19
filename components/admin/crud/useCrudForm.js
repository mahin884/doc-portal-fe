'use client'

import { useCallback, useMemo } from 'react'
import { useCrud } from './CrudProvider'

/**
 * Custom hook for CRUD form operations
 * Provides common form handlers and utilities
 */
export const useCrudForm = ({
  entity,
  createMutation,
  updateMutation,
  mode = 'create',
  entityData = null,
  onSuccess,
  onError,
  customSuccessMessage,
  additionalData = {}
}) => {
  const {
    navigateToList,
    handleCreateSuccess,
    handleUpdateSuccess,
    handleError
  } = useCrud()

  // Determine if we're in edit mode
  const isEdit = useMemo(() => {
    if (mode === 'edit') return true
    if (entityData && (entityData._id || entityData.id)) return true
    return false
  }, [mode, entityData])

  // Handle form submission
  const handleSubmit = useCallback(async (formData) => {
    try {
      const mutation = isEdit ? updateMutation : createMutation
      const payload = { ...formData, ...additionalData }

      const result = await mutation.mutateAsync(payload)

      // Call custom success handler first
      if (onSuccess) {
        await onSuccess(result, payload, isEdit)
      }

      // Show success message
      if (isEdit) {
        handleUpdateSuccess(result, customSuccessMessage?.update)
      } else {
        handleCreateSuccess(result, customSuccessMessage?.create)
      }

      // Navigate back to list
      navigateToList()

      return result
    } catch (error) {
      // Call custom error handler first
      if (onError) {
        await onError(error, isEdit)
      } else {
        // Default error handling
        const operation = isEdit ? 'update' : 'create'
        handleError(error, operation)
      }
      throw error
    }
  }, [
    isEdit,
    createMutation,
    updateMutation,
    additionalData,
    onSuccess,
    onError,
    customSuccessMessage,
    handleCreateSuccess,
    handleUpdateSuccess,
    handleError,
    navigateToList
  ])

  // Handle form cancellation
  const handleCancel = useCallback(() => {
    navigateToList()
  }, [navigateToList])

  // Loading state
  const loading = useMemo(() => {
    if (isEdit) {
      return updateMutation?.isPending || false
    }
    return createMutation?.isPending || false
  }, [isEdit, createMutation, updateMutation])

  return {
    isEdit,
    loading,
    handleSubmit,
    handleCancel,

    // Expose CRUD methods for custom handling
    navigateToList,
    handleCreateSuccess,
    handleUpdateSuccess,
    handleError,

    // Form utilities
    getTitle: useCallback((createTitle, editTitle) => {
      return isEdit ? editTitle : createTitle
    }, [isEdit]),

    getDescription: useCallback((createDesc, editDesc) => {
      return isEdit ? editDesc : createDesc
    }, [isEdit]),

    getButtonText: useCallback((createText = 'Create', editText = 'Update') => {
      return isEdit ? editText : createText
    }, [isEdit])
  }
}

export default useCrudForm