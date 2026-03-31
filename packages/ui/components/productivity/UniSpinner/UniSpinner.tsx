import React from 'react'
import { Spinner } from "@heroui/react"

function UniSpinner() {
  return (
    <div className="w-full flex justify-center items-center min-h-[200px]">
      <Spinner size="lg" color="primary" labelColor="primary" />
    </div>
  )
}

export default UniSpinner