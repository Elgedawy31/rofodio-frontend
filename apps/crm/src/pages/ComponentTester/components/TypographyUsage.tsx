import Typography, { H1, Label, P1 } from "@rofodio/ui/typography";
import React from 'react'


function TypographyUsage() {
  return (
    <>

      <Typography>Default body text</Typography>
      <Typography variant="title1" color="title">Main Title</Typography>
      <H1>Main Title</H1>
      <P1 color="bodyText">Some content</P1>
      <Label color="text2">Label text</Label>
      <Typography className="mb-4" variant="title2">Section Title</Typography>
    </>
  )
}

export default TypographyUsage