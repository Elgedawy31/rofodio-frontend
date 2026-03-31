import FileDetailsBar from "@/partials/files/FileDetailsBar";
import MyFilesContainer from "@/partials/files/MyFilesContent";
import Container from "@rofodio/ui/container";
import { useEffect } from "react";

function MyFiles() {

  useEffect(() => {
    fetch('http://localhost:3000/api/users/me')
  }, [])

  return (
    <Container>
      <div className="flex gap-4 lg:flex-row  flex-col">
        <div className="flex-[3]">
          <MyFilesContainer />
        </div>
        <div className="flex-1">
          <FileDetailsBar />
        </div>
      </div>
    </Container>
  );
}

export default MyFiles;
