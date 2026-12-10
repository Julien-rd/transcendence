COMPOSE  = docker compose -f docker-compose.yml

all:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

clean:
	$(COMPOSE) down --rmi local

fclean:
	$(COMPOSE) down --rmi all -v --remove-orphans

re: fclean all

.PHONY: all down clean fclean re
