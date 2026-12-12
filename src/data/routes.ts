import data from './routes.json'

type Route = { id: string; zh: string; en: string; markers: string[] }

export const collectionRoutes = data as Route[]
