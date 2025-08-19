export class AffectationService {
  constructor(app) {
    this.app = app;
    this.api = app.api; // suppose un service API central
  }

  async getDisponibles() {
  // Appel l’API pour récupérer les chambres libres
  return await this.api.get("/chambres/disponibles");
}
  async getAll() {
    // Récupère toutes les affectations
    return await this.api.get("/affectations");
  }

  async getById(id) {
    return await this.api.get(`/affectations/${id}`);
  }

  async createAffectation(data) {
    // data = { etudiantId, chambreId }
    return await this.api.post("/affectations", data);
  }

  async updateAffectation(id, data) {
    return await this.api.put(`/affectations/${id}`, data);
  }

  async deleteAffectation(id) {
    return await this.api.delete(`/affectations/${id}`);
  }
}
