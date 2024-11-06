pipeline {
    agent any

    stages {
        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }
        
        stage('Stop and Remove Containers') {
            steps {
                script {
                    def containersToExclude = ['nestjs_app_container', 'postgres_container']
                    containersToExclude.each { container ->
                        sh "docker stop $container || true"
                        sh "docker rm $container || true"
                    }
                }
            }
        }

        stage('Remove Specific Docker Images') {
            steps {
                script {
                    def imagesToRemove = ['mohamedryad/nestjs-app:v1', 'postgres']
                    imagesToRemove.each { image ->
                        sh "docker rmi $image || true"
                    }
                }
            }
        }

        stage('Remove Docker Volume') {
            steps {
                script {
                    def volumeToRemove = 'backend-superabbit-autiomation_postgres-data'
                    sh "docker volume rm $volumeToRemove || true"
                }
            }
        }

        stage('Docker Compose Build and Start') {
            steps {
                script {
                    dir('/var/jenkins_home/workspace/backend-superabbit-autiomation/') {
                        sh 'docker-compose up --build -d --no-recreate --no-deps nestjs-app postgres'
                    }
                }
            }
        }

        stage('push Docker Images with Docker-Compose') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'dockerhub', passwordVariable: 'DOCKERHUB_PASSWORD', usernameVariable: 'DOCKERHUB_USERNAME')]) {
                        sh 'echo $DOCKERHUB_PASSWORD | docker login -u $DOCKERHUB_USERNAME --password-stdin'
                        
                        dir('/var/jenkins_home/workspace/backend-superabbit-autiomation/') {
                            sh 'docker-compose push'
                        }
                    }
                }
            }
        }
    }
}
