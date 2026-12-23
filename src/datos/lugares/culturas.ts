import type { Sexo } from '../../motor/tipos';
import { MAS_APELLIDOS, MAS_ESPANOLES, MAS_NOMBRES } from './masNombres';

/** Nombres y apellidos. El aspecto no depende de ellos, sino del lugar: está en `poblacion.ts`. */
export interface Cultura {
  apellidos: string[];
  /** Nombres habituales según el año de nacimiento. */
  nombres: { desde: number; hasta: number; hombre: string[]; mujer: string[] }[];
  /** Cómo cambia el apellido de una mujer. */
  femenino?: 'eslavo' | 'polaco' | 'checo' | 'griego';
}
/** Un guion bajo une nombres de varias palabras. */
const lista = (texto: string) => texto.trim().split(/\s+/).map((x) => x.replaceAll('_', '\u00a0'));
const c = (hombre: string, mujer: string, apellidos: string, femenino?: Cultura['femenino']): Cultura => ({
  apellidos: lista(apellidos), nombres: [{ desde: 1900, hasta: 2200, hombre: lista(hombre), mujer: lista(mujer) }], ...(femenino && { femenino }),
});

export const CULTURAS = {
  espanola: {
    apellidos: lista(`García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez
      Hernández Ruiz Díaz Moreno Muñoz Álvarez Romero Gutiérrez Alonso Navarro Torres Domínguez Ramos Vázquez
      Ramírez Gil Serrano Morales Molina Blanco Suárez Castro Ortega Delgado Ortiz Marín Rubio Núñez Medina
      Sanz Castillo Iglesias Cortés Garrido Santos Guerrero Lozano Cano Cruz Méndez Flores Prieto Herrera Peña
      León Márquez Cabrera Gallego Calvo Vidal Campos Reyes Vega Fuentes Carrasco Aguilar Caballero Nieto
      Santana Pascual Herrero Montero Lorenzo Hidalgo Giménez Ibáñez Ferrer Durán Vicente Benítez Mora Arias
      Vargas Carmona Crespo Román Pastor Soto Sáez Velasco Soler Moya Esteban Parra Bravo Gallardo Rojas`),
    nombres: [
    {
      desde: 1900, hasta: 1959,
      hombre: lista('José Antonio Manuel Francisco Juan Luis Jesús Miguel Ángel Pedro Rafael Ramón Vicente Joaquín Andrés Fernando Enrique Santiago Tomás Julián'),
      mujer: lista('María Carmen Josefa Dolores Isabel Antonia Francisca Pilar Teresa Rosario Mercedes Concepción Ángeles Encarnación Luisa Manuela Juana Rosa Amparo Margarita'),
    },
    {
      desde: 1960, hasta: 1984,
      hombre: lista('Antonio José Manuel Francisco Juan David Javier Jesús Carlos Miguel Rafael Pedro Ángel Fernando Luis Sergio Jorge Alberto Óscar Raúl'),
      mujer: lista('María Carmen Ana Isabel Laura Cristina Marta Mónica Silvia Raquel Susana Patricia Yolanda Beatriz Eva Pilar Nuria Rosa Elena Sonia'),
    },
    {
      desde: 1985, hasta: 2009,
      hombre: lista('David Alejandro Daniel Javier Sergio Adrián Pablo Álvaro Carlos Jorge Iván Rubén Diego Víctor Raúl Mario Marcos Alberto Ismael Hugo'),
      mujer: lista('Laura María Cristina Marta Sara Andrea Ana Lucía Paula Alba Irene Patricia Beatriz Elena Raquel Nerea Claudia Marina Carla Rocío'),
    },
    {
      desde: 2010, hasta: 2200,
      hombre: lista('Hugo Mateo Martín Lucas Leo Daniel Alejandro Manuel Pablo Álvaro Adrián Enzo Mario Diego David Oliver Marco Thiago Marcos Gael Bruno Izan Nicolás Antonio Carlos Javier'),
      mujer: lista('Lucía Sofía Martina Valeria Julia María Paula Emma Daniela Carla Olivia Alma Sara Carmen Vega Lara Mía Valentina Lola Claudia Jimena Chloe Vera Alba Noa Elena'),
    },
  ],
  } as Cultura,
  latina: c(
    'Santiago Mateo Sebastián Matías Nicolás Diego Samuel Daniel Emiliano Leonardo Luis Carlos José Juan Miguel Jorge Andrés Fernando Ricardo Eduardo Héctor Óscar Raúl Rubén Gustavo Wilson Édgar Iván',
    'Sofía Valentina Camila Isabella Mariana Daniela Gabriela Alejandra María Ana Guadalupe Rosa Carmen Patricia Claudia Verónica Adriana Paola Andrea Lucía Ximena Fernanda Luz Gloria Marisol Yolanda Karina Lorena',
    'Hernández García Martínez López González Rodríguez Pérez Sánchez Ramírez Flores Gómez Morales Vázquez Jiménez Reyes Díaz Torres Gutiérrez Ruiz Mendoza Aguilar Ortiz Castillo Moreno Romero Álvarez Chávez Rivera Juárez Ramos Domínguez Herrera Medina Castro Vargas Guzmán Quispe Mamani Rojas Salazar Cárdenas Contreras Ríos Pineda Restrepo Ospina Zambrano Cedeño Valencia Mejía'),
  rioplatense: c(
    'Santiago Mateo Juan Bautista Benjamín Joaquín Tomás Franco Bruno Facundo Agustín Gonzalo Martín Pablo Diego Gustavo Marcelo Hernán Sergio Claudio Ignacio Lautaro Nahuel Ezequiel',
    'Sofía Martina Emma Catalina Delfina Julieta Milagros Florencia Agustina Rocío Carolina Mariana Silvina Gabriela Claudia Marcela Graciela Valeria Belén Soledad Victoria Lola Malena Pilar',
    'González Rodríguez Gómez Fernández López Díaz Martínez Pérez García Romero Sosa Álvarez Torres Ruiz Benítez Acosta Medina Herrera Suárez Aguirre Giménez Rossi Russo Ferrari Esposito Bianchi Romano Conti Moretti Gallo Silva Pereyra Molina Castro Rojas Ortiz Ferreyra Cabrera Bruno Marino Ricci'),
  caribena: c(
    'Santiago Mateo Sebastián Matías Nicolás Diego Samuel Daniel Yadiel Rafael Luis Carlos José Juan Miguel Jorge Andrés Fernando Ricardo Eduardo Héctor Óscar Raúl Rubén Gustavo Wilson Ramón Iván',
    'Sofía Valentina Camila Isabella Mariana Daniela Gabriela Alejandra María Ana Yaneisy Rosa Carmen Patricia Claudia Verónica Adriana Paola Andrea Lucía Altagracia Fernanda Luz Gloria Marisol Yolanda Karina Lorena',
    'Rodríguez Pérez González Hernández García Martínez Díaz Fernández López Santana Rosario Reyes Peña Jiménez De_la_Cruz Mejía Polanco Batista Núñez Ramos Marte Encarnación Valdés Castillo Cruz Rivera Colón Ortiz Báez Matos Almonte Guerrero'),
  portuguesa: c(
    'João Francisco Afonso Tomás Duarte Miguel Gonçalo Tiago Pedro Rui Nuno Luís José António Manuel Carlos Diogo Rodrigo Martim Paulo',
    'Maria Leonor Matilde Beatriz Carolina Mariana Inês Ana Francisca Catarina Joana Rita Sofia Marta Teresa Helena Margarida Isabel Alice Sandra',
    'Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Jesus Sousa Fernandes Gonçalves Gomes Lopes Marques Alves Almeida Ribeiro Pinto Carvalho Teixeira Moreira Correia Mendes Nunes Soares Vieira Monteiro Cardoso Rocha Neves Coelho'),
  brasilena: c(
    'Miguel Arthur Gael Heitor Theo Davi Gabriel Bernardo Lucas Matheus Rafael João Pedro Guilherme Felipe Thiago Rodrigo Marcos Antônio Carlos Paulo Luiz Anderson Leandro',
    'Helena Alice Laura Maria Valentina Heloísa Cecília Júlia Larissa Camila Beatriz Amanda Fernanda Juliana Patrícia Aline Adriana Luciana Vanessa Bruna Letícia Isadora Lívia Rosângela',
    'Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes Costa Ribeiro Martins Carvalho Almeida Lopes Soares Fernandes Vieira Barbosa Rocha Dias Nascimento Andrade Moreira Nunes Marques Machado Mendes Freitas Cardoso Ramos Teixeira Araújo'),
  inglesa: c(
    'Oliver Harry George Jack Noah Charlie Thomas William James Henry Alexander Edward Daniel Matthew Christopher Andrew David Paul Robert Michael Benjamin Samuel Liam Ethan',
    'Olivia Amelia Emily Isla Ava Grace Sophie Charlotte Lucy Emma Hannah Jessica Sarah Laura Rebecca Claire Helen Elizabeth Margaret Victoria Alice Chloe Ella Megan',
    'Smith Jones Taylor Brown Williams Wilson Johnson Davies Robinson Wright Thompson Evans Walker White Roberts Green Hall Wood Jackson Clarke Harris Clark Lewis Baker Turner Cooper Morris Bennett Parker Miller Anderson Campbell Stewart Murray Fraser'),
  irlandesa: c(
    'Conor Seán Patrick Oisín Cian Liam Declan Brendan Kevin Eoin Finn Michael James Daniel Rory Niall Aidan Darragh',
    'Aoife Saoirse Ciara Niamh Siobhán Orla Róisín Maeve Emma Kate Sinéad Gráinne Mary Bridget Caoimhe Clodagh Deirdre Fiona',
    'Murphy Kelly O’Sullivan Walsh Smith O’Brien Byrne Ryan O’Connor O’Neill Doyle McCarthy Gallagher Doherty Kennedy Lynch Murray Quinn Moore Nolan Brennan Dunne Daly Burke'),
  afroamericana: c(
    'Elijah Isaiah Malik Darnell Marcus Jamal Terrence Andre Xavier Jaylen DeShawn Tyrone Anthony Michael James Christopher Jordan Isaac',
    'Aaliyah Nia Imani Jada Destiny Keisha Tanya Monique Ebony Michelle Angela Kiara Naomi Zoe Gabrielle Simone Brianna Latoya',
    'Williams Johnson Smith Jones Brown Jackson Davis Thomas Harris Robinson Washington Jefferson Booker Banks Coleman Freeman Franklin Grant Hayes Henderson Joseph King Mosley Simmons'),
  francesa: c(
    'Gabriel Léo Raphaël Louis Lucas Hugo Jules Arthur Antoine Nicolas Julien Pierre Thomas Mathieu Philippe Laurent Olivier François Benoît Théo Étienne Guillaume Alain Michel',
    'Emma Jade Louise Alice Chloé Léa Manon Camille Julie Sophie Isabelle Nathalie Catherine Céline Aurélie Marie Claire Hélène Margaux Inès Juliette Élodie Sylvie Monique',
    'Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garcia Bertrand Roux Vincent Fournier Morel Girard André Lefèvre Mercier Dupont Lambert Bonnet François Martinez Legrand Garnier Faure Rousseau Blanc Guérin Boyer Tremblay Gagnon'),
  alemana: c(
    'Ben Paul Leon Finn Elias Jonas Felix Lukas Maximilian Moritz Jan Tobias Stefan Andreas Michael Thomas Klaus Jürgen Wolfgang Matthias Sebastian Florian Karl Niklas',
    'Mia Emma Hannah Sofia Lina Lea Anna Marie Clara Lena Laura Julia Katharina Sabine Petra Monika Susanne Birgit Claudia Johanna Charlotte Greta Ingrid Frieda',
    'Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Schäfer Koch Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann Hartmann Lange Werner Krause Lehmann Köhler Maier Huber Gruber Steiner Keller'),
  neerlandesa: c(
    'Daan Sem Levi Noah Lucas Finn Jesse Bram Thijs Lars Pieter Jeroen Bas Willem Hendrik Jan Kees Maarten Ruben Joost',
    'Emma Julia Mila Tess Sophie Zoë Sara Anna Lotte Fleur Femke Marieke Sanne Ingrid Anneke Wilma Eva Roos Saskia Marloes',
    'De_Jong Jansen De_Vries Van_den_Berg Bakker Van_Dijk Visser Smit Meijer De_Boer Mulder De_Groot Bos Vos Peters Hendriks Van_Leeuwen Dekker Brouwer De_Wit Dijkstra Peeters Maes Janssens Botha Van_der_Merwe Pretorius'),
  italiana: c(
    'Leonardo Francesco Tommaso Edoardo Alessandro Lorenzo Mattia Gabriele Riccardo Andrea Marco Luca Matteo Davide Giuseppe Giovanni Antonio Paolo Stefano Roberto Simone Federico Filippo Salvatore',
    'Sofia Aurora Giulia Ginevra Beatrice Alice Vittoria Emma Chiara Francesca Martina Sara Elisa Valentina Silvia Paola Laura Anna Maria Giovanna Elena Federica Ilaria Roberta',
    'Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De_Luca Mancini Costa Giordano Rizzo Lombardi Moretti Barbieri Fontana Santoro Mariani Rinaldi Caruso Ferrara Galli Martini Leone Longo Gentile Vitale Serra Fabbri'),
  nordica: c(
    'William Liam Noah Lucas Oscar Hugo Oliver Emil Axel Erik Lars Anders Nils Magnus Johan Fredrik Henrik Mikkel Jens Søren Jakob Mathias Olav Gustav',
    'Alice Maja Astrid Ella Freja Ida Nora Ingrid Sigrid Emma Alma Karin Anna Kristin Birgitta Helle Mette Linnea Elsa Hanne Marit Sofie Klara Solveig',
    'Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Hansen Johansen Olsen Larsen Andersen Pedersen Nielsen Jensen Christensen Sørensen Rasmussen Berg Haugen Lindberg Lindqvist Holm Lund Dahl Bakke Solberg'),
  finesa: c(
    'Leo Elias Oliver Eino Väinö Onni Mikael Antti Juha Matti Timo Jari Mika Ville Janne Petri Aleksi Tuomas',
    'Aino Helmi Sofia Eevi Aada Venla Hanna Laura Maria Tuula Anneli Minna Päivi Johanna Kaisa Sari Emilia Riikka',
    'Korhonen Virtanen Mäkinen Nieminen Mäkelä Hämäläinen Laine Heikkinen Koskinen Järvinen Lehtonen Lehtinen Saarinen Salminen Heinonen Niemi Kinnunen Salonen'),
  polaca: c(
    'Antoni Jan Jakub Aleksander Franciszek Szymon Filip Mikołaj Piotr Krzysztof Andrzej Tomasz Paweł Marcin Michał Marek Grzegorz Łukasz Stanisław Kacper',
    'Zofia Zuzanna Hanna Maja Julia Oliwia Alicja Anna Maria Katarzyna Małgorzata Agnieszka Barbara Ewa Krystyna Magdalena Joanna Monika Natalia Karolina',
    'Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Kwiatkowski Krawczyk Kaczmarek Piotrowski Grabowski Zając Pawłowski Michalski Król Wieczorek Jabłoński Wróbel', 'polaco'),
  checa: c(
    'Jakub Jan Tomáš Matyáš Adam Vojtěch Filip Ondřej Lukáš David Petr Pavel Martin Josef Jiří Michal Marek Štěpán',
    'Eliška Tereza Anna Adéla Karolína Natálie Kristýna Barbora Lucie Jana Marie Eva Hana Lenka Kateřina Petra Zuzana Veronika',
    'Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Marek Pospíšil Hájek Jelínek Král Růžička Beneš Fiala Sedláček Kováč Horváth Varga', 'checo'),
  hungara: c(
    'Bence Máté Levente Dominik Ádám Gergő Balázs Zoltán László István József Gábor Péter András Tamás Attila Dániel Márton',
    'Hanna Anna Zoé Luca Emma Réka Eszter Katalin Mária Erzsébet Ildikó Zsuzsanna Judit Ágnes Kinga Nóra Boglárka Dóra',
    'Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp Takács Juhász Lakatos Mészáros Oláh Simon'),
  rumana: c(
    'Andrei Matei David Ștefan Alexandru Ionuț Mihai Cristian Gabriel Adrian Florin Marian Ion Gheorghe Vasile Radu Bogdan Luca',
    'Maria Ioana Andreea Elena Sofia Ana Daria Alexandra Mihaela Cristina Gabriela Daniela Georgiana Raluca Simona Diana Larisa Denisa',
    'Popa Popescu Ionescu Radu Dumitru Stan Stoica Gheorghe Matei Ciobanu Rusu Constantin Marin Munteanu Moldovan Șerban Lazăr Cojocaru Nistor Dobre'),
  balcanica: c(
    'Luka Marko Ivan David Petar Filip Nikola Josip Stefan Ante Milan Dragan Zoran Goran Igor Aleksandar Matej Jure Emir Tarik',
    'Mia Ema Ana Sara Lucija Petra Ivana Marija Jelena Milica Nina Maja Katarina Dragana Snežana Tanja Amina Lejla Marta Nika',
    'Horvat Kovačević Babić Marić Jurić Novak Petrović Jovanović Nikolić Marković Đorđević Stojanović Ilić Pavlović Hodžić Popović Knežević Vuković Zupan Kralj Tomić Matić Lukić'),
  bulgara: c(
    'Georgi Aleksandar Martin Dimitar Ivan Kaloyan Nikolay Boris Viktor Petar Stefan Hristo Todor Vasil Plamen Krasimir',
    'Maria Viktoria Nikol Sofia Raya Gergana Elena Desislava Ivanka Radka Tsvetelina Yana Teodora Kalina Milena Silvia',
    'Ivanov Georgiev Dimitrov Petrov Nikolov Hristov Stoyanov Todorov Iliev Angelov Vasilev Atanasov Petkov Kolev Marinov Popov', 'eslavo'),
  rusa: c(
    'Aleksandr Mijaíl Artiom Iván Maksim Daniil Dmitri Matvei Serguéi Andréi Alekséi Nikolái Vladímir Yuri Pável Ígor Víktor Kirill Oleg Román',
    'Sofia Anna Maria Eva Alisa Polina Daria Ekaterina Tatiana Olga Irina Natalia Elena Svetlana Yulia Anastasia Ksenia Liudmila Galina Vera',
    'Ivanov Smirnov Kuznetsov Popov Vasiliev Petrov Sokolov Mijáilov Novikov Fiódorov Morozov Vólkov Alekséiev Lébedev Semiónov Yegórov Pávlov Kozlov Stepánov Nikoláiev Orlov Andréiev Makárov Zajárov', 'eslavo'),
  ucraniana: c(
    'Artem Oleksandr Maksym Danylo Dmytro Andrii Matvii Bohdan Ivan Taras Serhii Volodymyr Mykola Vasyl Yurii Roman Petro Oleh',
    'Sofiia Anna Yeva Polina Solomiia Zlata Olena Oksana Kateryna Nataliia Tetiana Iryna Yuliia Liudmyla Halyna Mariia Daryna Viktoriia',
    'Melnyk Shevchenko Boiko Kovalenko Bondarenko Tkachenko Kovalchuk Kravchenko Oliinyk Shevchuk Koval Polishchuk Bondar Tkachuk Moroz Marchenko Lysenko Rudenko Savchenko Petrenko'),
  griega: c(
    'Georgios Dimitris Konstantinos Ioannis Nikolaos Panagiotis Christos Vasilis Alexandros Spyros Thanasis Michalis Andreas Stavros Petros Leonidas',
    'Maria Eleni Ekaterini Vasiliki Sofia Georgia Anastasia Dimitra Ioanna Angeliki Christina Zoi Despina Katerina Danai Irini',
    'Papadopoulos Vlachos Angelopoulos Nikolaidis Georgiou Petridis Athanasiadis Dimitriadis Papadakis Pappas Karagiannis Vasileiou Economou Antoniou Makris Samaras Christodoulou Ioannidis', 'griego'),
  baltica: c(
    'Jonas Lukas Matas Markus Rasmus Kristjan Jānis Andris Edgars Tomas Mantas Vytautas Mart Tõnu Siim Juris Artūrs Darius',
    'Emilija Lina Greta Anna Liene Līga Katrin Kadri Triin Kristīne Rūta Austėja Marta Ieva Maarja Ilze Egle Jūratė',
    'Tamm Saar Sepp Kask Rebane Ozols Kalniņš Liepiņš Balodis Krūmiņš Petraitis Jankauskas Balčiūnas Butkus Urbonas Mägi Ilves Zariņš'),
  albanesa: c(
    'Ardit Arben Erion Luan Besnik Klajdi Gentian Dritan Agron Endrit Altin Ilir',
    'Elira Drita Arta Besa Mirela Anisa Klea Era Vjosa Teuta Blerta Alba',
    'Hoxha Shehu Prifti Dervishi Gjoka Leka Kola Basha Meta Krasniqi Berisha Gashi Marku Hysa'),
  turca: c(
    'Yusuf Eymen Emir Mustafa Ahmet Mehmet Ali Hasan Hüseyin Murat Emre Burak Kerem Can Serkan Oğuz Kaan Deniz Selim Tolga',
    'Zeynep Elif Defne Asel Azra Ayşe Fatma Emine Hatice Merve Esra Büşra Selin Ece Derya Gül Leyla Sevgi Nur Pınar',
    'Yılmaz Kaya Demir Çelik Şahin Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Korkmaz'),
  arabe: c(
    'Mohamed Ahmed Omar Youssef Ali Hassan Ibrahim Khalid Karim Hamza Amine Rachid Said Tarek Mahmoud Mustafa Bilal Samir Nabil Walid',
    'Fatima Aicha Maryam Khadija Zahra Salma Nour Layla Yasmine Amina Hana Samira Rania Leila Naima Sara Houda Mona Dina Imane',
    'El_Amrani Bennani Alaoui Haddad Mansour Khalil Hassan Ibrahim Nasser Saleh Farouk Aziz Rahmani Benali Bouzid Trabelsi Ben_Salah Hamdi Khoury Saab Darwish Al-Harbi Al-Sayed Najjar Idrissi Tazi Chraibi Mahfouz'),
  hebrea: c(
    'David Noam Ariel Yosef Itai Daniel Moshe Eitan Yonatan Avi Uri Amit Guy Omer Shlomo Yaakov',
    'Tamar Maya Noa Shira Yael Adele Sarah Rachel Talia Avigail Michal Dana Hila Orly Ruth Miriam',
    'Cohen Levi Mizrahi Peretz Biton Dahan Avraham Friedman Malka Azoulay Katz Yosef David Amar Gabay Shapiro Ben-David'),
  persa: c(
    'Amir Ali Hossein Reza Mehdi Arash Dariush Kourosh Behnam Farhad Omid Saeed Navid Babak Hamid Parsa',
    'Zahra Fatemeh Maryam Sara Nasrin Shirin Leila Parisa Neda Mina Roya Azadeh Niloufar Setareh Mahsa Taraneh',
    'Mohammadi Hosseini Ahmadi Karimi Rezaei Moradi Jafari Rahimi Kazemi Ebrahimi Hashemi Sadeghi Norouzi Farhadi Tehrani'),
  india: c(
    'Aarav Vihaan Arjun Rohan Rahul Amit Sanjay Vijay Rajesh Suresh Ravi Anil Karan Aditya Krishna Manoj Deepak Vikram Nikhil Ashok Imran Gurpreet',
    'Ananya Diya Priya Aadhya Saanvi Pooja Neha Anjali Sunita Kavita Lakshmi Meena Deepika Shreya Asha Radha Rekha Nisha Sneha Geeta Ayesha Simran',
    'Sharma Kumar Singh Patel Gupta Reddy Das Nair Iyer Mehta Joshi Verma Rao Yadav Mishra Chatterjee Mukherjee Banerjee Desai Kapoor Malhotra Khan Pillai Shah Kaur Naidu Thapa'),
  musulmanaAsia: c(
    'Muhammad Ali Ahmed Hassan Usman Bilal Imran Hamza Tariq Asif Faisal Kamran Zubair Rahim Karim Shahid Nadeem Arif',
    'Fatima Ayesha Zainab Maryam Hira Sana Nadia Rabia Bushra Farah Nasreen Shabana Tahmina Rukhsana Sadia Amna Iqra Samina',
    'Khan Ahmed Hussain Malik Iqbal Akhtar Sheikh Butt Chaudhry Qureshi Rahman Islam Hossain Mirza Siddiqui Begum Miah Alam Uddin'),
  china: c(
    'Wei Jun Hao Ming Lei Yang Jie Tao Qiang Peng Bo Feng Chen Yifan Zihan Haoran Jianguo Guoqiang Xiang Kai',
    'Li Na Fang Xiuying Min Jing Yan Juan Xia Mei Lan Ying Yuting Zihan Xinyi Yutong Hui Lin Qing Xue',
    'Wang Li Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu Sun Ma Zhu Hu Guo He Lin Gao Luo Zheng Liang Xie Tang Deng Cao'),
  japonesa: c(
    'Haruto Sota Yuto Ren Minato Yuki Daiki Kenta Takumi Kenji Hiroshi Takashi Satoshi Makoto Akira Shinji Ryo Kaito Naoki Ichiro',
    'Yui Hina Aoi Sakura Mei Rin Miyu Yuna Haruka Misaki Ayumi Naomi Keiko Yoko Michiko Akiko Emi Kaori Mai Tomoko',
    'Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Shimizu Saito Mori Abe Ikeda Hashimoto'),
  coreana: c(
    'Min-jun Seo-jun Do-yun Ji-ho Ha-jun Jun-seo Sung-min Dong-hyun Jae-hyun Young-ho Sang-hoon Jin-woo Kyung-soo Tae-yang Hyun-woo Chul-soo',
    'Seo-yeon Ji-woo Ha-eun Seo-yun Min-seo Ji-yeon Soo-jin Hye-jin Eun-ji Mi-kyung Young-hee Yuna Bo-ram Hyun-ju Sun-hee Da-eun',
    'Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Oh Seo Shin Kwon Hwang Ahn Song Ryu Hong'),
  vietnamita: c(
    'Minh Huy Nam Khoa Tuấn Đức Hùng Dũng Quang Long Phong Hải Sơn Bảo Phúc Khôi',
    'Linh Hương Lan Mai Trang Thảo Ngọc Hà Phương Yến Hoa Nga Thu Anh Vy Châu',
    'Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý'),
  tailandesa: c(
    'Somchai Anan Kittisak Nattapong Prasert Thanawat Krit Arthit Chai Niran Pakorn Surasak Wichai Tawan',
    'Malee Siriporn Anong Kanya Ploy Nok Suda Pim Kamala Araya Lalita Mali Naree Ratana',
    'Saetang Srisuk Chaiyasit Wongsa Boonmee Suwan Thongdee Rattanakorn Charoen Intha Kaewmanee Phromma Somboon Sukjai'),
  indonesia: c(
    'Budi Agus Andi Dedi Rizky Bayu Eko Hendra Joko Adi Fajar Arif Ahmad Yusuf Dimas Iwan',
    'Siti Dewi Sri Putri Ayu Rina Wati Indah Nur Lestari Maya Ratna Fitri Yuni Kartika Intan',
    'Santoso Wijaya Saputra Hidayat Setiawan Kurniawan Nugroho Susanto Gunawan Pratama Siregar Nasution Lubis Suryadi Hartono Utami Abdullah Ismail Rahman'),
  filipina: c(
    'Jose Juan Mark John Angelo Christian Joshua Gabriel Ramon Eduardo Rodel Jerome Paolo Miguel Danilo Arnel',
    'Maria Angel Princess Jasmine Grace Rosa Luzviminda Cristina Michelle Joy Marites Althea Andrea Lourdes Jennifer Kristine',
    'Santos Reyes Cruz Bautista Ocampo Garcia Mendoza Torres Castillo Aquino Ramos Villanueva Dela_Cruz Pascual Magsaysay Salvador Navarro Dizon Manalo'),
  jemer: c(
    'Sok Dara Vannak Sopheap Rith Bora Samnang Piseth Visal Kosal',
    'Sophea Bopha Chanthy Srey Kunthea Sreymom Maly Rachana Nary Theary',
    'Sok Chea Keo Heng Chan Kim Ly Sam Prak Ouk Meas Seng'),
  esteparia: c(
    'Nursultan Aibek Daniyar Yerlan Arman Bat-Erdene Temuulen Ganbold Askar Timur Bolat Tömör',
    'Aizhan Aigerim Dana Madina Saule Oyuna Altan Nomin Zarina Gulnara Asel Sarnai',
    'Nurlan Akhmet Omar Suleimen Bold Ganbaatar Batbayar Serik Kassym Abdrakhman Dorj Erdene'),
  nigeriana: c(
    'Chinedu Emeka Oluwaseun Tunde Ibrahim Musa Chukwudi Femi Segun Abubakar Kelechi Ifeanyi Kwame Kofi Kwesi Yaw Ayodele Sani Uche Babatunde',
    'Ngozi Chioma Aisha Folake Amara Adaeze Funmilayo Zainab Ifeoma Yetunde Halima Akosua Ama Abena Efua Blessing Grace Bisi Chiamaka Temitope',
    'Okafor Adeyemi Okonkwo Bello Eze Balogun Nwosu Abdullahi Ogunleye Obi Adebayo Mohammed Mensah Owusu Boateng Asante Osei Agyeman Danjuma Lawal Okoro Chukwu'),
  africanaFranca: c(
    'Mamadou Ousmane Ibrahima Cheikh Moussa Abdoulaye Amadou Koffi Kouamé Yao Jean-Pierre Christian Patrice Serge Alassane Modou Didier Samuel',
    'Fatou Aminata Awa Mariama Aïssatou Khady Adjoua Affoué Akissi Chantal Marie Sylvie Rokhaya Astou Solange Clarisse Bintou Ndeye',
    'Diop Ndiaye Fall Diallo Traoré Koné Touré Ouattara Kouassi Yao Coulibaly Bamba Sow Ba Sarr Mbaye Mbarga Fotso Kamga Ngono Eto Biya'),
  haitiana: c(
    'Jean Pierre Emmanuel Wilner Frantz Ricardo Jacques Stanley Reginald Junior Evens Mackenson',
    'Marie Rose Mirlande Nadège Guerline Fabiola Widline Islande Carline Esther Roseline Yvrose',
    'Jean Pierre Joseph Louis Charles Saint-Louis Baptiste François Toussaint Étienne Michel Desrosiers'),
  suajili: c(
    'Juma Baraka Hassan Kamau Otieno Kipchoge Mwangi Wanyama Omondi Musa Joseph Daniel Peter Emmanuel Moses Abdi Okello Mugisha',
    'Amina Zawadi Neema Wanjiru Akinyi Njeri Halima Mercy Grace Esther Faith Chebet Achieng Nakato Asha Rehema Fatuma Joyce',
    'Mwangi Otieno Ochieng Kamau Njoroge Kariuki Wanjala Kiprono Mushi Komba Massawe Juma Okello Musoke Mugisha Kato Odhiambo Mutua'),
  etiope: c(
    'Abebe Dawit Tesfaye Yonas Solomon Bekele Haile Getachew Mulugeta Henok Samuel Biniam',
    'Almaz Tigist Selam Hanna Meseret Aster Bethlehem Hiwot Sara Mekdes Genet Rahel',
    'Bekele Tesfaye Haile Gebre Alemu Tadesse Girma Abebe Mengistu Wolde Kebede Assefa'),
  surafricana: c(
    'Sipho Thabo Lungelo Bongani Mandla Tshepo Kagiso Lwazi Themba Sizwe Andile Siyabonga Lerato Vusi',
    'Nomsa Thandiwe Lindiwe Zanele Nokuthula Precious Palesa Naledi Nomvula Busisiwe Ayanda Refilwe Zodwa Ntombi',
    'Nkosi Dlamini Ndlovu Khumalo Mokoena Sithole Mahlangu Zulu Molefe Mthembu Naidoo Mabaso Maluleke Radebe'),
  africanaLusa: c(
    'João Manuel António Domingos Paulo Pedro Armando Fernando Nelson Celso Edson Hélder Osvaldo Mateus',
    'Maria Ana Teresa Isabel Graça Esperança Lurdes Joana Cátia Yolanda Celeste Rosa Filomena Sónia',
    'Dos_Santos Domingos Manuel João Neto Francisco Machava Mondlane Cossa Sitoe Chissano Kiala Lopes Tembe'),
  congolesa: c(
    'Patrick Christian Héritier Trésor Fabrice Joseph Papy Dieudonné Cédric Jonathan Félix Pascal',
    'Marie Chantal Bibiche Grâce Nathalie Mireille Divine Esther Clarisse Béatrice Rachel Odette',
    'Kabongo Mbuyi Ilunga Mukendi Tshibangu Kalala Ngoy Mutombo Kasongo Lukaku Mbala Nsimba'),
  pacifica: c(
    'Sione Tevita Josefa Semi Waisake Manu Kele Tane John Peter Michael Jone',
    'Mere Litia Ana Salote Losana Sera Moana Aroha Kiri Grace Lupe Adi',
    'Tupou Vakatawa Naulu Ratu Waqa Kila Tuilagi Ngata Parata Henare Kaupa Namaliu'),
  antillana: c(
    'Andre Curtis Dwayne Errol Garfield Jermaine Kemar Leroy Marlon Nigel Omar Ricardo Shawn Trevor Winston Devon Kareem Desmond',
    'Alicia Beverley Camille Denise Keisha Kerry-Ann Marcia Nadine Natalie Paulette Shanice Simone Tamika Tricia Yvonne Shelly Carlene Joy',
    'Brown Campbell Williams Smith Johnson Charles Joseph Baptiste Thompson Clarke Francis Edwards Alleyne Greenidge Browne James Lewis Roberts Pierre Gordon Grant Bailey Reid Morgan'),
  africanaInglesa: c(
    'Mohamed Foday Alimamy Sorie Ibrahim Abu Lamin Momodou Ebrima Prince Emmanuel George Samuel Joseph Alhaji Musa',
    'Fatmata Mariama Isatu Kadiatu Aminata Hawa Princess Comfort Musu Fatou Binta Jainaba Patience Esther Martha Finda',
    'Kamara Sesay Koroma Conteh Bangura Kargbo Turay Jalloh Mansaray Cole Johnson Doe Toe Weah Ceesay Jallow Njie Touray Sanneh Cooper'),
  somali: c(
    'Mohamed Abdi Ahmed Hassan Farah Abdullahi Yusuf Omar Ismail Mahad Liban Guled Warsame Said',
    'Hodan Fadumo Amina Hibo Sahra Ayaan Ifrah Asha Khadra Deqa Hamdi Idil Nimco Faiza',
    'Abdi Farah Hassan Ali Warsame Mohamud Osman Jama Aden Nur Hersi Duale Guled Barre Egal'),
  nilota: c(
    'Deng Garang Majok Kuol Bol Akol Machar Lual Chol Gatluak Koang John Peter Santino',
    'Achol Nyandeng Akech Nyibol Ayen Adut Abuk Nyakim Nyaruot Mary Rebecca Awut Aluel Elizabeth',
    'Deng Garang Mayom Bol Akech Majok Gatwech Lual Kuol Machar Ajak Malual Chol Gai Riek'),
  bantuAustral: c(
    'Tendai Tatenda Farai Blessing Chanda Mwila Bwalya Kondwani Chikondi Thoko Joseph Moses Johannes Petrus Gift Innocent Simon Takudzwa',
    'Chipo Rudo Tariro Nyasha Mutinta Chileshe Mulenga Thandiwe Grace Memory Precious Chimwemwe Ndapewa Selma Helena Loveness Tsitsi Ruth',
    'Moyo Ncube Sibanda Dube Chikwanha Banda Phiri Mwale Tembo Zulu Mulenga Chirwa Nyirenda Shikongo Nangolo Shilongo Hamutenya Marufu Mapfumo Chanda'),
  malgache: c(
    'Rakoto Hery Tiana Faly Mamy Solofo Lova Njaka Toky Andry Haja Jean Rivo Fidy',
    'Voahirana Lalao Hanta Fara Noro Vola Mialy Tahina Soa Lanto Bodo Miora Nivo Haingo',
    'Rakotomalala Randrianarisoa Rasoanaivo Andriamanitra Razafindrakoto Ramanantsoa Rabemananjara Raharison Andrianjafy Ratsimba Rakotondrabe Razafy'),
  armenia: c(
    'Armen Tigran Davit Narek Hayk Aram Gor Karen Vahagn Arsen Samvel Hovhannes Levon Ashot',
    'Anahit Ani Mariam Narine Lusine Gayane Lilit Nare Hasmik Arpi Karine Astghik Sona Mane',
    'Sargsyan Harutyunyan Hovhannisyan Grigoryan Petrosyan Khachatryan Vardanyan Hakobyan Karapetyan Gevorgyan Avetisyan Manukyan Ghazaryan Mkrtchyan'),
  georgiana: c(
    'Giorgi Luka Nika Davit Irakli Levan Zurab Vakhtang Lasha Sandro Tornike Temur Gela Shota',
    'Nino Mariam Ana Tamar Ketevan Salome Eka Nana Lia Natia Teona Khatuna Maka Elene',
    'Beridze Kapanadze Gelashvili Maisuradze Giorgadze Lomidze Tsiklauri Kvaratskhelia Mchedlishvili Bolkvadze Khutsishvili Kobakhidze Janelidze Dvali'),
  azeri: c(
    'Ali Elvin Rashad Orkhan Murad Tural Farid Kamran Vugar Ilham Samir Emin Ramil Nijat',
    'Aysel Leyla Gunel Nigar Aynur Sevda Zahra Fidan Lala Ulviyya Narmin Kamala Turkan Sabina',
    'Aliyev Mammadov Hasanov Huseynov Guliyev Ismayilov Abdullayev Rzayev Karimov Ibrahimov Jafarov Babayev Mustafayev', 'eslavo'),
  centroasiatica: c(
    'Aziz Jamshid Sardor Rustam Farrukh Bobur Timur Bekzod Alisher Dilshod Firdavs Suhrob Azamat Nurbek Merdan Ulugbek',
    'Nilufar Malika Dilnoza Gulnora Madina Zarina Shahnoza Feruza Nigora Aigul Jyldyz Sevara Kamola Ogulgerek Mohira Aziza',
    'Karimov Rahimov Yusupov Ismoilov Abdullaev Saidov Nazarov Sharipov Tursunov Ergashev Umarov Mirzoev Sultanov Berdiev Asanov Usmonov', 'eslavo'),
  afgana: c(
    'Ahmad Mohammad Abdul Farid Najib Hamid Jawad Zalmai Wali Habib Rahim Omar Nasir Haroon',
    'Zahra Fatima Laila Maryam Shabnam Farida Soraya Nilofar Parwana Zarmina Roya Freshta Nargis Palwasha',
    'Ahmadi Rahimi Karimi Noori Hashimi Stanikzai Amiri Sharifi Popal Wardak Haidari Mohammadi Azizi Sultani Popalzai'),
  curda: c(
    'Azad Baran Karwan Rebin Hiwa Soran Rizgar Dilshad Sherko Aram Diyar Zana',
    'Berivan Dilan Shilan Rojin Zilan Nazdar Shler Helin Avin Jwan Hero Tara',
    'Barzani Karim Rashid Salih Hawrami Amin Mahmood Zebari Rasul Aziz Barwari Jaff'),
  birmana: c(
    'Aung Kyaw Min Zaw Thura Htet Myo Naing Soe Win Tun Ko Ye Hein',
    'Aye Khin Su Hnin Thida Ei May Nilar Moe Phyu Wai Yadanar Zin Thandar',
    'Aung Win Htun Oo Kyaw Lwin Myint Naing Soe Tun Hlaing Zaw Maung Swe'),
  lao: c(
    'Bounmy Khamphone Somphone Vilay Sengdao Phouvong Thongchanh Souk Anousone Khamla Bounthavy Phet',
    'Bounmy Keo Noy Chanthala Vilayvanh Somsanith Manivanh Phonesavanh Dao Khamla Latsamy Thipphachanh',
    'Phommachanh Sisouphanh Keomany Vongsa Chanthavong Sayavong Phimmasone Inthavong Souvannavong Xaiyavong Bounyavong Luangrath'),
  butanesa: c(
    'Tenzin Karma Sonam Dorji Tshering Ugyen Jigme Pema Kinley Namgay Wangchuk Phuntsho',
    'Pema Sonam Choden Dechen Tshering Karma Yangchen Kinley Deki Lhamo Sangay Tenzin',
    'Dorji Wangchuk Tshering Wangdi Tenzin Penjor Namgyel Lhamo Gyeltshen Zangmo Phuntsho Rinzin'),
  polinesia: c(
    'Sione Tevita Tane Wiremu Tama Semisi Ioane Faleolo Viliami Manaia Penitala Lopeti Hemi Nikau',
    'Mere Ana Moana Aroha Kiri Lupe Sela Mele Losa Talia Hine Malia Tiare Anahera',
    'Tupou Parata Henare Ngata Tuilagi Leota Faleafa Taufa Tamasese Vea Walker Taione Fifita Kingi Pohatu Tauiwi'),
  micronesia: c(
    'John Tioti Ioane Kiarie Anote Bwere Jeremiah Hilbert David Alik Kessai Marcus Deireragea Baron',
    'Tekarei Maria Neina Kaiea Hilda Loreen Emlyn Rosa Anita Terube Merelyn Teresia Dilbung Sandra',
    'Tong Tabai Kabua Nakamura Remengesau Loeak Heine Mori Aliklik Adeang Scotty Rengiil Tito Note Harris Sigrah'),
};
export type IdCultura = keyof typeof CULTURAS;

const sumar = (destino: string[], texto: string) => { for (const x of lista(texto)) if (!destino.includes(x)) destino.push(x); };
for (const [id, [hombre, mujer, apellidos]] of Object.entries(MAS_NOMBRES)) {
  const x: Cultura = CULTURAS[id as IdCultura];
  sumar(x.apellidos, apellidos);
  for (const n of x.nombres) { sumar(n.hombre, hombre); sumar(n.mujer, mujer); }
}
sumar(CULTURAS.espanola.apellidos, MAS_APELLIDOS);
for (const n of CULTURAS.espanola.nombres) { sumar(n.hombre, MAS_ESPANOLES[n.hasta]![0]); sumar(n.mujer, MAS_ESPANOLES[n.hasta]![1]); }
export const culturaPorId = (id: string): Cultura => { const x = (CULTURAS as Record<string, Cultura>)[id]; if (!x) throw new Error(`No existe la cultura ${id}`); return x; };

/** Donde cada cual lleva un apellido del padre y otro de la madre. */
export const DOS_APELLIDOS: ReadonlySet<string> = new Set<IdCultura>(['espanola', 'latina', 'rioplatense', 'caribena', 'portuguesa', 'brasilena', 'africanaLusa']);

export function nombresDe(cultura: string, sexo: Sexo, anio: number): string[] {
  // Las partidas de varias generaciones llegan muy lejos: desde ahí valen los últimos nombres conocidos.
  const { nombres } = culturaPorId(cultura), periodo = nombres.find((n) => anio >= n.desde && anio <= n.hasta) ?? (anio > nombres.at(-1)!.hasta ? nombres.at(-1) : undefined);
  if (!periodo) throw new Error(`Faltan nombres (${cultura}) para el año ${anio}`);
  return periodo[sexo];
}

/** «Kowalski» y «Kowalska», «Novák» y «Nováková». Quien ya lo lleva en femenino no cambia. */
export function apellidoSegunSexo(apellido: string, cultura: string, sexo: Sexo): string {
  const { femenino } = culturaPorId(cultura);
  if (sexo === 'hombre' || !femenino) return apellido;
  if (femenino === 'polaco') return apellido.replace(/ki$/, 'ka');
  if (femenino === 'griego') return apellido.replace(/os$/, 'ou').replace(/is$/, 'i').replace(/as$/, 'a');
  if (femenino === 'eslavo') return apellido.replace(/([oe]v|ín|in)$/, '$1a');
  return /(ová|á)$/.test(apellido) ? apellido : apellido.endsWith('ý') ? apellido.replace(/ý$/, 'á') : `${apellido.replace(/a$/, '').replace(/([^aeiouáéíóúůý])e([ckl])$/, '$1$2')}ová`;
}
