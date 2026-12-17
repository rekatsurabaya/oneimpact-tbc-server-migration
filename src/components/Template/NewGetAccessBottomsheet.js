import type { NextPage } from 'next'
import React , { useEffect, useState } from 'react'
import Button from '@material-ui/core/Button';

import Container from '@material-ui/core/Container';





import { BottomSheet } from 'react-spring-bottom-sheet'
import type { GetStaticProps } from './_app.tsx'

export { getStaticProps } from './_app.tsx'

const SimpleFixturePage: NextPage<GetStaticProps> = ({
  description,
  homepage,
  meta,
  name,
}) => {
  const [open, setOpen] = useState(false)

  // Ensure it animates in when loaded
  useEffect(() => {
    setOpen(true)
  }, [])

  function onDismiss() {
    setOpen(false)
  }

  return (
    <>
     
      <Container>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <BottomSheet
          open={open}
          onDismiss={onDismiss}
          snapPoints={({ minHeight }) => minHeight}
        >
       
            <p>
              Using  lets users close the sheet by swiping
              it down, tapping on the backdrop or by hitting  on
              their keyboard.
            </p>
           
              <div className="bg-gray-200 block rounded-md h-10 w-full my-10" />
              <p>
                The height adjustment is done automatically, it just works™!
              </p>
              <div className="bg-gray-200 block rounded-md h-10 w-full my-10" />
           
            <Button onClick={onDismiss} className="w-full">
              Dismiss
            </Button>
         
        </BottomSheet>
      </Container>
    </>
  )
}

export default SimpleFixturePage