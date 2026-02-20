export interface ClassroomCourse {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
  courseState: "ACTIVE" | "ARCHIVED" | "PROVISIONED" | "DECLINED" | "SUSPENDED";
  enrollmentCode?: string;
}

export interface ClassroomMaterial {
  driveFile?: {
    driveFile: {
      id: string;
      title: string;
      alternateLink: string;
    };
    shareMode: string;
  };
  youtubeVideo?: {
    id: string;
    title: string;
    alternateLink: string;
  };
  link?: {
    url: string;
    title: string;
  };
}

export interface ClassroomCourseWork {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  materials?: ClassroomMaterial[];
  state: "PUBLISHED" | "DRAFT" | "DELETED";
  creationTime: string;
  updateTime: string;
  workType: "ASSIGNMENT" | "SHORT_ANSWER_QUESTION" | "MULTIPLE_CHOICE_QUESTION";
}

export interface ClassroomCoursesResponse {
  courses: ClassroomCourse[];
  nextPageToken?: string;
}

export interface ClassroomCourseWorkResponse {
  courseWork: ClassroomCourseWork[];
  nextPageToken?: string;
}
