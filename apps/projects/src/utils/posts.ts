const posts = [
  {
    _id: "1",
    title: "post 01",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 4,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "2",
    title: "post 02",
    imageUrl:
      "https://images.unsplash.com/photo-1727393623493-2f5aa1b1a4cf?q=80&w=1902&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 5,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "3",
    title: "post 03",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "4",
    title: "post 03",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "5",
    title: "post 05",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "6",
    title: "post 06",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "7",
    title: "post 07",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "8",
    title: "post 08",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "9",
    title: "post 09",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "10",
    title: "post 10",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "11",
    title: "post 11",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "12",
    title: "post 12",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "13",
    title: "post 13",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "14",
    title: "post 14",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "15",
    title: "post 15",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "16",
    title: "post 16",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 8,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
  {
    _id: "17",
    title: "post 17",
    imageUrl:
      "https://images.unsplash.com/photo-1544894079-e81a9eb1da8b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    seoScore: 9,
    createdAt: "2024-09-29T11:58:58.307Z",
  },
];
export default posts;
