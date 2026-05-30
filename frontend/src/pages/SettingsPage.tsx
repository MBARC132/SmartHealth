import { useState } from 'react'

import { Card } from '../components/ui/card'
import { Input } from '../components/ui/field'

export function SettingsPage() {
  const [district, setDistrict] = useState('Nagpur Rural Zone')
  const [smsNumber, setSmsNumber] = useState('+91 90000 11111')

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">Deployment & Governance</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">District command center</label>
            <Input value={district} onChange={(event) => setDistrict(event.target.value)} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Escalation SMS number</label>
            <Input value={smsNumber} onChange={(event) => setSmsNumber(event.target.value)} />
          </div>
          <p className="text-sm text-muted-foreground">Configure environment values in `frontend/.env` and `backend/.env` for production deployment on Vercel and Render/Railway.</p>
        </div>
      </Card>
      <Card>
        <h2 className="mb-5 font-display text-2xl font-bold">System Health</h2>
        <div className="space-y-3 text-sm">
          <p>Frontend: Vite + React + Tailwind dashboard shell</p>
          <p>Backend: FastAPI modular services with JWT and SQLAlchemy</p>
          <p>AI Models: Random Forest loader with XGBoost and LSTM hooks</p>
          <p>Offline sync: Local queue for ASHA report submission</p>
        </div>
      </Card>
    </div>
  )
}
