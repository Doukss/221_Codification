export class AffectationController {
  constructor(app) {
    this.app = app;
    this.service = app.getService("affectations");
    this.eventBus = app.eventBus;
  }

  async loadAffectations() {
    try {
      const affectations = await this.service.getAll();
      this.eventBus.publish("affectations:loaded", affectations);
    } catch (error) {
      console.error("Erreur chargement affectations :", error);
      this.app.services.notifications.show("Impossible de charger les affectations", "error");
    }
  }

  async createAffectation(data) {
    try {
      await this.service.createAffectation(data);
      this.app.services.notifications.show("Affectation créée avec succès", "success");
      this.eventBus.publish("affectations:updated");
    } catch (error) {
      console.error("Erreur création affectation :", error);
      this.app.services.notifications.show("Erreur lors de la création", "error");
    }
  }

  async updateAffectation(id, data) {
    try {
      await this.service.updateAffectation(id, data);
      this.app.services.notifications.show("Affectation mise à jour avec succès", "success");
      this.eventBus.publish("affectations:updated");
    } catch (error) {
      console.error("Erreur mise à jour affectation :", error);
      this.app.services.notifications.show("Erreur lors de la mise à jour", "error");
    }
  }

  async deleteAffectation(id) {
    try {
      await this.service.deleteAffectation(id);
      this.app.services.notifications.show("Affectation supprimée", "success");
      this.eventBus.publish("affectations:updated");
    } catch (error) {
      console.error("Erreur suppression affectation :", error);
      this.app.services.notifications.show("Erreur lors de la suppression", "error");
    }
  }
}
