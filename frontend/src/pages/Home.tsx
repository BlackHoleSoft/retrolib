import { FC } from 'react'
import { useNavigate } from 'react-router-dom'

export const Home: FC = () => {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold mb-4">
          RetroLib
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          ИИ-ассистент для поиска по технической документации ретро-автомобилей
        </p>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Задавайте вопросы о технических характеристиках, ремонте, допусках и моментах затяжки
          </p>
          <button
            onClick={() => navigate('/chat')}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-8 py-2"
          >
            Начать диалог
          </button>
        </div>
      </div>
    </div>
  )
}
